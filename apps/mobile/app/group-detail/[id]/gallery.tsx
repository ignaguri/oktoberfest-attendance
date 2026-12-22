import { TZDate } from "@date-fns/tz";
import { TIMEZONE } from "@prostcounter/shared/constants";
import { useGroupGallery, useGroupName } from "@prostcounter/shared/hooks";
import { useTranslation } from "@prostcounter/shared/i18n";
import { formatLocalized } from "@prostcounter/shared/utils";
import { getInitials } from "@prostcounter/ui";
import { Stack, useLocalSearchParams } from "expo-router";
import { Camera } from "lucide-react-native";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Image,
  type LayoutChangeEvent,
  Pressable,
  RefreshControl,
  ScrollView,
  type ScrollViewInstance,
} from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import { PhotoDetailModal } from "@/components/gallery/photo-detail-modal";
import { Avatar, AvatarFallbackText, AvatarImage } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { ErrorState } from "@/components/ui/error-state";
import { HStack } from "@/components/ui/hstack";
import { MugLoader } from "@/components/ui/mug-loader";
import { Text } from "@/components/ui/text";
import { View } from "@/components/ui/view";
import { VStack } from "@/components/ui/vstack";
import { BackgroundColors, IconColors } from "@/lib/constants/colors";
import { photoTileSize } from "@/lib/layout/content-width";
import { useContentWidth } from "@/lib/layout/use-content-width";
import { getAvatarUrl, getBeerPictureUrl } from "@/lib/utils";

const IMAGE_GAP = 4;
// Covers `p-4` on both sides
const GRID_PADDING = 32;

interface GalleryPhoto {
  id: string;
  userId: string;
  username: string;
  fullName: string | null;
  avatarUrl: string | null;
  pictureUrl: string;
  date: string;
  createdAt: string;
}

interface GroupedGallery {
  date: string;
  formattedDate: string;
  users: {
    userId: string;
    username: string;
    fullName: string | null;
    avatarUrl: string | null;
    photos: GalleryPhoto[];
  }[];
}

/**
 * Transform flat gallery data to grouped by date and user
 */
function groupGalleryData(photos: GalleryPhoto[]): GroupedGallery[] {
  const grouped: Record<string, Record<string, GalleryPhoto[]>> = {};

  for (const photo of photos) {
    const dateKey = photo.date;
    const userKey = photo.userId;

    if (!grouped[dateKey]) {
      grouped[dateKey] = {};
    }
    if (!grouped[dateKey][userKey]) {
      grouped[dateKey][userKey] = [];
    }
    grouped[dateKey][userKey].push(photo);
  }

  // Convert to array and sort by date descending
  return Object.entries(grouped)
    .sort(([a], [b]) => new Date(b).getTime() - new Date(a).getTime())
    .map(([date, users]) => ({
      date,
      formattedDate: formatLocalized(new TZDate(date, TIMEZONE), "EEEE, MMMM d"),
      users: Object.entries(users).map(([userId, userPhotos]) => ({
        userId,
        username: userPhotos[0].username,
        fullName: userPhotos[0].fullName,
        avatarUrl: userPhotos[0].avatarUrl,
        photos: userPhotos,
      })),
    }));
}

export default function GroupGalleryScreen() {
  const { t } = useTranslation();
  const { id, date, photoId } = useLocalSearchParams<{
    id: string;
    date?: string;
    photoId?: string;
  }>();
  const [selectedPhoto, setSelectedPhoto] = useState<{
    id: string;
    url: string;
  } | null>(null);

  const contentWidth = useContentWidth();
  const imageSize = photoTileSize({ width: contentWidth - GRID_PADDING, gap: IMAGE_GAP });

  const scrollViewRef = useRef<ScrollViewInstance>(null);
  const dateTargetYRef = useRef<number | null>(null);
  const isFollowingDateRef = useRef(true);

  // Opened from a past day's recap: keep re-scrolling to the target day's latest known y until the user drags
  const scrollToDateTarget = useCallback(() => {
    if (!isFollowingDateRef.current || dateTargetYRef.current === null) {
      return;
    }
    scrollViewRef.current?.scrollTo({ y: dateTargetYRef.current, animated: false });
  }, []);

  const handleDaySectionLayout = useCallback(
    (dayDate: string, event: LayoutChangeEvent) => {
      if (dayDate !== date) {
        return;
      }
      dateTargetYRef.current = event.nativeEvent.layout.y;
      scrollToDateTarget();
    },
    [date, scrollToDateTarget],
  );

  const handleScrollBeginDrag = useCallback(() => {
    isFollowingDateRef.current = false;
  }, []);

  // Fetch gallery data
  const {
    data: galleryData,
    loading: isLoading,
    error,
    refetch,
    isRefetching,
  } = useGroupGallery(id || "");

  // Fetch group name for header
  const { data: groupName } = useGroupName(id || "");

  // Group photos by date and user
  const groupedGallery = useMemo(
    () => groupGalleryData((galleryData as GalleryPhoto[]) || []),
    [galleryData],
  );

  const hasPhotos = groupedGallery.length > 0;

  // Opened from a reaction or tag notification: show that photo once the gallery has it
  const hasOpenedLinkedPhotoRef = useRef(false);
  useEffect(() => {
    if (!photoId || hasOpenedLinkedPhotoRef.current || !galleryData) {
      return;
    }
    hasOpenedLinkedPhotoRef.current = true;
    const linkedPhoto = (galleryData as GalleryPhoto[]).find((photo) => photo.id === photoId);
    const linkedPhotoUrl = linkedPhoto ? getBeerPictureUrl(linkedPhoto.pictureUrl) : undefined;
    if (linkedPhotoUrl) {
      setSelectedPhoto({ id: photoId, url: linkedPhotoUrl });
    }
  }, [photoId, galleryData]);

  const handleImagePress = useCallback((photoId: string, imageUrl: string) => {
    setSelectedPhoto({ id: photoId, url: imageUrl });
  }, []);

  const handleCloseModal = useCallback(() => {
    setSelectedPhoto(null);
  }, []);

  // Loading state
  if (isLoading && !galleryData) {
    return (
      <View className="flex-1 items-center justify-center bg-background-50">
        <Stack.Screen
          options={{
            title: t("groups.gallery.title"),
          }}
        />
        <MugLoader />
      </View>
    );
  }

  // Error state
  if (error) {
    return (
      <View className="flex-1 items-center justify-center bg-background-50">
        <Stack.Screen
          options={{
            title: t("groups.gallery.title"),
          }}
        />
        <ErrorState error={error} onRetry={refetch} />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Stack.Screen
        options={{
          title: groupName
            ? t("groups.gallery.titleWithName", {
                groupName,
              })
            : t("groups.gallery.title"),
        }}
      />

      <ScrollView
        ref={scrollViewRef}
        className="flex-1 bg-background-50"
        refreshControl={<RefreshControl refreshing={isRefetching ?? false} onRefresh={refetch} />}
        onContentSizeChange={scrollToDateTarget}
        onScrollBeginDrag={handleScrollBeginDrag}
      >
        <VStack space="lg" className="p-4 pb-8">
          {/* Empty State */}
          {!hasPhotos && (
            <Card variant="outline" size="md" className="items-center bg-white p-8">
              <Camera size={48} color={IconColors.disabled} />
              <Text className="mt-4 text-center text-lg font-medium text-typography-700">
                {t("groups.gallery.empty.title")}
              </Text>
              <Text className="mt-2 text-center text-sm text-typography-500">
                {t("groups.gallery.empty.description")}
              </Text>
            </Card>
          )}

          {/* Photo Grid by Date */}
          {groupedGallery.map((dayGroup) => (
            <VStack
              key={dayGroup.date}
              space="md"
              onLayout={(event) => handleDaySectionLayout(dayGroup.date, event)}
            >
              {/* Date Header */}
              <Text className="text-lg font-semibold text-typography-900">
                {dayGroup.formattedDate}
              </Text>

              {/* Users for this date */}
              {dayGroup.users.map((userGroup) => (
                <VStack key={userGroup.userId} space="sm">
                  {/* User Header */}
                  <HStack space="sm" className="items-center">
                    <Avatar size="xs">
                      {userGroup.avatarUrl ? (
                        <AvatarImage
                          source={{ uri: getAvatarUrl(userGroup.avatarUrl) }}
                          alt={userGroup.username}
                        />
                      ) : (
                        <AvatarFallbackText>
                          {getInitials({
                            fullName: userGroup.fullName,
                            username: userGroup.username,
                          })}
                        </AvatarFallbackText>
                      )}
                    </Avatar>
                    <Text className="text-sm font-medium text-typography-700">
                      {userGroup.username || userGroup.fullName || t("common.unknown")}
                    </Text>
                  </HStack>

                  {/* Photo Grid */}
                  <HStack className="flex-wrap" style={{ gap: IMAGE_GAP }}>
                    {userGroup.photos.map((photo) => {
                      const imageUrl = getBeerPictureUrl(photo.pictureUrl);

                      return (
                        <Pressable
                          key={photo.id}
                          onPress={() => imageUrl && handleImagePress(photo.id, imageUrl)}
                          accessibilityLabel={t("groups.gallery.accessibility.photoBy", {
                            username: userGroup.username,
                          })}
                          accessibilityHint={t("groups.gallery.accessibility.tapToView")}
                          style={{
                            width: imageSize,
                            height: imageSize,
                            borderRadius: 8,
                            overflow: "hidden",
                            backgroundColor: BackgroundColors[100],
                          }}
                        >
                          {imageUrl ? (
                            <Image
                              source={{ uri: imageUrl }}
                              style={{
                                width: "100%",
                                height: "100%",
                              }}
                              resizeMode="cover"
                              alt=""
                              accessibilityLabel={t("groups.gallery.accessibility.photoBy", {
                                username: userGroup.username,
                              })}
                            />
                          ) : (
                            <View className="h-full w-full items-center justify-center bg-gray-200">
                              <Camera size={24} color={IconColors.disabled} />
                            </View>
                          )}
                        </Pressable>
                      );
                    })}
                  </HStack>
                </VStack>
              ))}
            </VStack>
          ))}
        </VStack>
      </ScrollView>

      {/* Photo Detail Modal with Reactions & Comments */}
      <PhotoDetailModal
        visible={!!selectedPhoto}
        photoId={selectedPhoto?.id || null}
        photoUrl={selectedPhoto?.url || null}
        groupId={id || ""}
        onClose={handleCloseModal}
      />
    </GestureHandlerRootView>
  );
}
