import {
  useAddComment,
  useAddReaction,
  useDeleteComment,
  usePhotoComments,
  usePhotoReactions,
  useRemoveReaction,
} from "@prostcounter/shared/hooks";
import { useTranslation } from "@prostcounter/shared/i18n";
import { ALLOWED_EMOJIS } from "@prostcounter/shared/schemas";
import { formatRelativeTime } from "@prostcounter/shared/utils";
import { cn, getInitials } from "@prostcounter/ui";
import { useRouter } from "expo-router";
import { Send, Trash2, X } from "lucide-react-native";
import React, { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PhotoTagsSection } from "@/components/photo-tags/photo-tags-section";
import { Avatar, AvatarFallbackText, AvatarImage } from "@/components/ui/avatar";
import { CappedTextInput as TextInput } from "@/components/ui/capped-text";
import { HStack } from "@/components/ui/hstack";
import { MugLoader } from "@/components/ui/mug-loader";
import { Text } from "@/components/ui/text";
import { View } from "@/components/ui/view";
import { VStack } from "@/components/ui/vstack";
import { useAuth } from "@/lib/auth/AuthContext";
import { Colors, IconColors } from "@/lib/constants/colors";
import { useSafeWidth } from "@/lib/layout/use-content-width";
import { getAvatarUrl } from "@/lib/utils";

const PHOTO_ASPECT_RATIO = 0.75;
// Leaves room for reactions and comments when the window is wider than tall
const MAX_PHOTO_HEIGHT_RATIO = 0.5;

interface PhotoDetailModalProps {
  visible: boolean;
  photoId: string | null;
  photoUrl: string | null;
  /** Without a group there are no reactions or comments, only who is in the photo */
  groupId?: string;
  onClose: () => void;
}

export function PhotoDetailModal({
  visible,
  photoId,
  photoUrl,
  groupId,
  onClose,
}: PhotoDetailModalProps) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const safeWidth = useSafeWidth();
  const router = useRouter();
  const [imageLoading, setImageLoading] = useState(true);
  const [commentText, setCommentText] = useState("");

  // Data hooks
  const { data: reactionsData } = usePhotoReactions(photoId || "", groupId ?? "");
  const { data: comments } = usePhotoComments(photoId || "", groupId ?? "");
  const addReaction = useAddReaction();
  const removeReaction = useRemoveReaction();
  const addComment = useAddComment();
  const deleteComment = useDeleteComment();

  const userReactions = useMemo(
    () => reactionsData?.userReactions || [],
    [reactionsData?.userReactions],
  );
  const reactions = useMemo(() => reactionsData?.reactions || [], [reactionsData?.reactions]);

  const handleToggleReaction = useCallback(
    async (emoji: string) => {
      if (!photoId || !groupId) {
        return;
      }

      try {
        const hasReacted = userReactions.includes(emoji);
        if (hasReacted) {
          await removeReaction.mutateAsync({ photoId, groupId, emoji });
        } else {
          await addReaction.mutateAsync({ photoId, groupId, emoji });
        }
      } catch {
        // Error handling is in the mutation hooks
      }
    },
    [photoId, groupId, userReactions, addReaction, removeReaction],
  );

  const handleAddComment = useCallback(async () => {
    if (!photoId || !groupId || !commentText.trim()) {
      return;
    }

    try {
      await addComment.mutateAsync({
        photoId,
        groupId,
        content: commentText.trim(),
      });
      setCommentText("");
    } catch {
      // Error handling is in the mutation hooks
    }
  }, [photoId, groupId, commentText, addComment]);

  const handleDeleteComment = useCallback(
    async (commentId: string) => {
      if (!photoId || !groupId) {
        return;
      }

      try {
        await deleteComment.mutateAsync({ photoId, commentId, groupId });
      } catch {
        // Error handling is in the mutation hooks
      }
    },
    [photoId, groupId, deleteComment],
  );

  const getReactionCount = useCallback(
    (emoji: string): number => {
      const reaction = reactions.find((r: { emoji: string; count: number }) => r.emoji === emoji);
      return reaction?.count || 0;
    },
    [reactions],
  );

  const renderComment = useCallback(
    ({
      item,
    }: {
      item: {
        id: string;
        userId: string;
        username: string;
        avatarUrl: string | null;
        content: string;
        createdAt: string;
      };
    }) => {
      const isOwnComment = item.userId === user?.id;

      return (
        <HStack space="sm" className="px-4 py-2">
          <Avatar size="xs">
            {item.avatarUrl ? (
              <AvatarImage source={{ uri: getAvatarUrl(item.avatarUrl) }} alt={item.username} />
            ) : (
              <AvatarFallbackText>{getInitials({ username: item.username })}</AvatarFallbackText>
            )}
          </Avatar>
          <VStack className="flex-1">
            <HStack className="items-center justify-between">
              <HStack space="xs" className="items-center">
                <Text className="text-sm font-semibold text-typography-900">{item.username}</Text>
                <Text className="text-xs text-typography-400">
                  {formatRelativeTime(new Date(item.createdAt))}
                </Text>
              </HStack>
              {isOwnComment && (
                <Pressable
                  onPress={() => handleDeleteComment(item.id)}
                  accessibilityLabel={t("groups.gallery.photoDetail.deleteComment")}
                  className="p-1"
                >
                  <Trash2 size={14} color={IconColors.error} />
                </Pressable>
              )}
            </HStack>
            <Text className="text-sm text-typography-700">{item.content}</Text>
          </VStack>
        </HStack>
      );
    },
    [user?.id, t, handleDeleteComment],
  );

  // Closing first: the viewer is a Modal and a profile screen cannot sit on top of it
  const handleTaggedUserPress = useCallback(
    (userId: string) => {
      onClose();
      router.push(`/user/${userId}`);
    },
    [onClose, router],
  );

  if (!visible || !photoId || !photoUrl) return null;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <View
          className="flex-1 bg-white"
          style={{ paddingLeft: insets.left, paddingRight: insets.right }}
        >
          {/* Header with close button */}
          <View
            className="flex-row items-center justify-between border-b border-outline-200 px-4 pb-2"
            style={{ paddingTop: Math.max(insets.top, 12) }}
          >
            <Text className="text-lg font-semibold text-typography-900">
              {groupId
                ? t("groups.gallery.photoDetail.reactions")
                : t("groups.gallery.photoDetail.photo")}
            </Text>
            <Pressable
              onPress={onClose}
              accessibilityLabel={t("groups.gallery.photoDetail.close")}
              className="rounded-full p-2"
            >
              <X size={24} color={IconColors.default} />
            </Pressable>
          </View>

          {/* Photo */}
          <View className="items-center bg-black">
            {imageLoading && (
              <View className="absolute inset-0 items-center justify-center">
                <MugLoader />
              </View>
            )}
            <Image
              source={{ uri: photoUrl }}
              style={{
                width: "100%",
                height: Math.min(
                  safeWidth * PHOTO_ASPECT_RATIO,
                  windowHeight * MAX_PHOTO_HEIGHT_RATIO,
                ),
              }}
              resizeMode="contain"
              onLoadStart={() => setImageLoading(true)}
              onLoadEnd={() => setImageLoading(false)}
              accessibilityLabel={t("groups.gallery.photoDetail.photo")}
              alt=""
            />
          </View>

          <PhotoTagsSection
            photoId={photoId}
            groupId={groupId}
            onUserPress={handleTaggedUserPress}
          />

          {groupId && (
            <>
              {/* Emoji Reactions Row */}
              <View className="border-b border-outline-200 px-4 py-3">
                <HStack space="sm" className="justify-center">
                  {ALLOWED_EMOJIS.map((emoji) => {
                    const hasReacted = userReactions.includes(emoji);
                    const count = getReactionCount(emoji);

                    return (
                      <Pressable
                        key={emoji}
                        onPress={() => handleToggleReaction(emoji)}
                        accessibilityLabel={t("groups.gallery.photoDetail.reactWith", { emoji })}
                        accessibilityHint={
                          hasReacted
                            ? t("groups.gallery.photoDetail.tapToRemoveReaction")
                            : t("groups.gallery.photoDetail.tapToReact")
                        }
                        className={cn(
                          "flex-row items-center rounded-full px-3 py-1.5",
                          hasReacted
                            ? "border-2 border-primary-500 bg-primary-50"
                            : "border border-outline-200 bg-background-50",
                        )}
                      >
                        <Text className="text-lg">{emoji}</Text>
                        {count > 0 && (
                          <Text
                            className={cn(
                              "ml-1 text-xs font-semibold",
                              hasReacted ? "text-primary-600" : "text-typography-500",
                            )}
                          >
                            {count}
                          </Text>
                        )}
                      </Pressable>
                    );
                  })}
                </HStack>
              </View>

              {/* Comments Section */}
              <View className="flex-1">
                <View className="border-b border-outline-200 px-4 py-2">
                  <Text className="text-sm font-semibold text-typography-700">
                    {t("groups.gallery.photoDetail.comments")}
                  </Text>
                </View>

                {comments && comments.length > 0 ? (
                  <FlatList
                    data={comments}
                    renderItem={renderComment}
                    keyExtractor={(item) => item.id}
                    className="flex-1"
                    contentContainerStyle={{ paddingVertical: 4 }}
                  />
                ) : (
                  <View className="flex-1 items-center justify-center p-8">
                    <Text className="text-center text-sm text-typography-400">
                      {t("groups.gallery.photoDetail.noComments")}
                    </Text>
                  </View>
                )}
              </View>

              {/* Comment Input */}
              <View
                className="border-t border-outline-200 px-4 py-3"
                style={{ paddingBottom: Math.max(insets.bottom, 8) }}
              >
                <HStack space="sm" className="items-center">
                  <TextInput
                    value={commentText}
                    onChangeText={setCommentText}
                    placeholder={t("groups.gallery.photoDetail.addComment")}
                    placeholderTextColor={Colors.gray[400]}
                    maxLength={500}
                    multiline
                    className="flex-1 rounded-full border border-outline-300 bg-background-50 px-4 py-2 text-sm text-typography-900"
                  />
                  <Pressable
                    onPress={handleAddComment}
                    disabled={!commentText.trim() || addComment.loading}
                    accessibilityLabel={t("groups.gallery.photoDetail.send")}
                    className={cn(
                      "rounded-full p-2",
                      commentText.trim() ? "bg-primary-500" : "bg-background-200",
                    )}
                  >
                    {addComment.loading ? (
                      <ActivityIndicator size="small" color={Colors.white} />
                    ) : (
                      <Send
                        size={18}
                        color={commentText.trim() ? IconColors.white : IconColors.disabled}
                      />
                    )}
                  </Pressable>
                </HStack>
              </View>
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
