import { zodResolver } from "@hookform/resolvers/zod";
import {
  useGroupMembers,
  useGroupSettings,
  useLeaveGroup,
  useRemoveMember,
  useUpdateGroup,
} from "@prostcounter/shared/hooks";
import { useTranslation } from "@prostcounter/shared/i18n";
import { WINNING_CRITERIA_IDS, WinningCriteriaSchema } from "@prostcounter/shared/schemas";
import type { GroupMember } from "@prostcounter/shared/schemas";
import { useLocalSearchParams, useRouter } from "expo-router";
import { LogOut, Save, Settings as SettingsIcon, UserPlus, Users } from "lucide-react-native";
import { useCallback } from "react";
import { Controller, useForm } from "react-hook-form";
import { RefreshControl, ScrollView } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { z } from "zod";

import { GroupMembersList } from "@/components/groups/group-members-list";
import { InviteLinkSection } from "@/components/groups/invite-link-section";
import { JoinRequestsSection } from "@/components/groups/join-requests-section";
import { SentInvitationsSection } from "@/components/groups/sent-invitations-section";
import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  useAlertDialog,
} from "@/components/ui/alert-dialog";
import { Button, ButtonSpinner, ButtonText } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ErrorState } from "@/components/ui/error-state";
import { Heading } from "@/components/ui/heading";
import { HStack } from "@/components/ui/hstack";
import { Input, InputField } from "@/components/ui/input";
import { MugLoader } from "@/components/ui/mug-loader";
import {
  Select,
  SelectBackdrop,
  SelectContent,
  SelectDragIndicator,
  SelectDragIndicatorWrapper,
  SelectIcon,
  SelectInput,
  SelectItem,
  SelectPortal,
  SelectTrigger,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Text } from "@/components/ui/text";
import { Textarea, TextareaInput } from "@/components/ui/textarea";
import { View } from "@/components/ui/view";
import { VStack } from "@/components/ui/vstack";
import { useAuth } from "@/lib/auth/AuthContext";
import { Colors, IconColors } from "@/lib/constants/colors";
import { useSyncRefresh } from "@/lib/database/adapted-hooks";
import { useOfflineSafe } from "@/lib/database/offline-provider";
import { removeLeftGroup } from "@/lib/database/sync/pull-groups";
import { hasLostGroupAccess } from "@/lib/groups/group-access";
import { logger } from "@/lib/logger";

// Form validation schema
const UpdateGroupFormSchema = z.object({
  name: z
    .string()
    .min(1, "Group name is required")
    .max(100, "Group name must be 100 characters or less"),
  description: z.string().max(500).optional().nullable(),
  winningCriteria: WinningCriteriaSchema,
});

type UpdateGroupFormData = z.infer<typeof UpdateGroupFormSchema>;

const WINNING_CRITERIA_OPTIONS = [
  {
    value: "total_beers",
    label: "groups.criteria.totalBeers",
    defaultLabel: "Total Beers",
  },
  {
    value: "days_attended",
    label: "groups.criteria.daysAttended",
    defaultLabel: "Days Attended",
  },
  {
    value: "avg_beers",
    label: "groups.criteria.avgBeers",
    defaultLabel: "Avg Beers per Day",
  },
  {
    value: "tents_visited",
    label: "groups.criteria.tentsVisited",
    defaultLabel: "Most Tents Visited",
  },
  {
    value: "longest_streak",
    label: "groups.criteria.longestStreak",
    defaultLabel: "Longest Streak",
  },
] as const;

export default function GroupSettingsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const { dialog, showDialog, closeDialog } = useAlertDialog();
  const { syncAndRefresh } = useSyncRefresh();
  const { isReady, getDb } = useOfflineSafe();

  // Fetch group settings
  const {
    data: groupResponse,
    loading: isLoadingGroup,
    error: groupError,
    refetch: refetchGroup,
    isRefetching: isRefetchingGroup,
  } = useGroupSettings(id || "");

  const group = groupResponse?.data;

  // Fetch members
  const {
    data: members,
    loading: isLoadingMembers,
    refetch: refetchMembers,
    isRefetching: isRefetchingMembers,
  } = useGroupMembers(id || "");

  // Mutations
  const updateGroup = useUpdateGroup();
  const removeMember = useRemoveMember();
  const leaveGroup = useLeaveGroup();

  const isCreator = user?.id === group?.createdBy;
  const isLoading = isLoadingGroup || isLoadingMembers;
  const isRefetching = isRefetchingGroup || isRefetchingMembers;

  // Form setup
  const {
    control,
    handleSubmit,
    reset: _reset,
    formState: { errors, isDirty },
  } = useForm<UpdateGroupFormData>({
    resolver: zodResolver(UpdateGroupFormSchema),
    values: group
      ? {
          name: group.name,
          description: group.description || "",
          winningCriteria: group.winningCriteria,
        }
      : undefined,
  });

  // Handle save
  const onSubmit = useCallback(
    async (data: UpdateGroupFormData) => {
      if (!id) return;

      try {
        await updateGroup.mutateAsync({
          groupId: id,
          updates: {
            name: data.name,
            description: data.description || null,
            winningCriteriaId: WINNING_CRITERIA_IDS[data.winningCriteria],
          },
        });
        refetchGroup();
        showDialog(t("common.status.success"), t("groups.settings.updateSuccess"));
      } catch (error) {
        logger.error("Failed to update group:", error);
        showDialog(t("common.status.error"), t("groups.settings.updateError"));
      }
    },
    [id, updateGroup, refetchGroup, showDialog, t],
  );

  // Handle remove member
  const handleRemoveMember = useCallback(
    (userId: string, memberName: string) => {
      showDialog(
        t("groups.settings.removeMemberTitle"),
        t("groups.settings.removeMemberMessage", {
          name: memberName,
        }),
        "destructive",
        async () => {
          try {
            await removeMember.mutateAsync({ groupId: id!, userId });
            refetchMembers();
          } catch (error) {
            logger.error("Failed to remove member:", error);
            showDialog(t("common.status.error"), t("common.errors.generic"), "destructive");
          }
        },
      );
    },
    [id, removeMember, refetchMembers, showDialog, t],
  );

  // Handle leave group
  // eslint-disable-next-line react-hooks/preserve-manual-memoization
  const handleLeaveGroup = useCallback(() => {
    showDialog(
      t("groups.settings.leaveTitle"),
      t("groups.settings.leaveMessage"),
      "destructive",
      async () => {
        try {
          await leaveGroup.mutateAsync({
            groupId: id!,
            userId: user?.id || "",
          });
          // Not replace: that would stack a second (tabs) navigator.
          router.dismissTo("/(tabs)/groups");
          // The list reads local SQLite, which still has this group.
          if (isReady) {
            await removeLeftGroup(getDb(), id!);
          }
          await syncAndRefresh();
        } catch (error) {
          logger.error("Failed to leave group:", error);
          showDialog(t("common.status.error"), t("common.errors.generic"), "destructive");
        }
      },
    );
  }, [id, user?.id, leaveGroup, isReady, getDb, syncAndRefresh, router, showDialog, t]);

  // Handle refresh
  const onRefresh = useCallback(() => {
    refetchGroup();
    refetchMembers();
  }, [refetchGroup, refetchMembers]);

  // Loading state
  if (isLoading && !group) {
    return (
      <View className="flex-1 items-center justify-center bg-background-50">
        <MugLoader />
      </View>
    );
  }

  // Error state; a failed refresh keeps the group that is already loaded
  if (groupError && (!group || hasLostGroupAccess(groupError))) {
    return (
      <View className="flex-1 items-center justify-center bg-background-50">
        <ErrorState error={groupError} onRetry={refetchGroup} />
      </View>
    );
  }

  // No group found
  if (!group) {
    return (
      <View className="flex-1 items-center justify-center bg-background-50 p-6">
        <SettingsIcon size={48} color={IconColors.disabled} />
        <Text className="mt-4 text-center text-typography-500">
          {t("groups.settings.notFound")}
        </Text>
        <Button variant="outline" action="secondary" className="mt-4" onPress={() => router.back()}>
          <ButtonText>{t("common.buttons.goBack")}</ButtonText>
        </Button>
      </View>
    );
  }

  const isSaving = updateGroup.loading;
  const isRemovingMember = removeMember.loading;
  const isLeaving = leaveGroup.loading;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ScrollView
        className="flex-1 bg-background-50"
        refreshControl={<RefreshControl refreshing={isRefetching ?? false} onRefresh={onRefresh} />}
      >
        <VStack space="lg" className="p-4 pb-8">
          {/* Group Details Card */}
          {isCreator && (
            <Card variant="elevated" size="lg" className="bg-background-0">
              <VStack space="lg">
                <HStack space="sm" className="items-center">
                  <SettingsIcon size={18} color={IconColors.primary} />
                  <Text className="font-medium text-typography-900">
                    {t("groups.settings.details")}
                  </Text>
                </HStack>

                {/* Group Name */}
                <VStack space="sm">
                  <Text className="text-sm font-medium text-typography-700">
                    {t("groups.create.nameLabel")}
                  </Text>
                  <Controller
                    control={control}
                    name="name"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <Input size="md">
                        <InputField
                          value={value}
                          onChangeText={onChange}
                          onBlur={onBlur}
                          autoCapitalize="words"
                        />
                      </Input>
                    )}
                  />
                  {errors.name && (
                    <Text className="text-sm text-error-600">{errors.name.message}</Text>
                  )}
                </VStack>

                {/* Description */}
                <VStack space="sm">
                  <Text className="text-sm font-medium text-typography-700">
                    {t("groups.settings.description")}
                  </Text>
                  <Controller
                    control={control}
                    name="description"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <Textarea size="md">
                        <TextareaInput
                          placeholder={t("groups.settings.descriptionPlaceholder")}
                          value={value || ""}
                          onChangeText={onChange}
                          onBlur={onBlur}
                          numberOfLines={3}
                        />
                      </Textarea>
                    )}
                  />
                  {errors.description && (
                    <Text className="text-sm text-error-600">{errors.description.message}</Text>
                  )}
                </VStack>

                {/* Winning Criteria */}
                <VStack space="sm">
                  <Text className="text-sm font-medium text-typography-700">
                    {t("groups.create.criteriaLabel")}
                  </Text>
                  <Controller
                    control={control}
                    name="winningCriteria"
                    render={({ field: { onChange, value } }) => (
                      <Select selectedValue={value} onValueChange={onChange}>
                        <SelectTrigger variant="outline" size="md">
                          <SelectInput
                            value={
                              WINNING_CRITERIA_OPTIONS.find((opt) => opt.value === value)
                                ? t(
                                    WINNING_CRITERIA_OPTIONS.find((opt) => opt.value === value)!
                                      .label,
                                  )
                                : ""
                            }
                          />
                          <SelectIcon className="mr-3" />
                        </SelectTrigger>
                        <SelectPortal>
                          <SelectBackdrop />
                          <SelectContent>
                            <SelectDragIndicatorWrapper>
                              <SelectDragIndicator />
                            </SelectDragIndicatorWrapper>
                            {WINNING_CRITERIA_OPTIONS.map((option) => (
                              <SelectItem
                                key={option.value}
                                label={t(option.label)}
                                value={option.value}
                              />
                            ))}
                          </SelectContent>
                        </SelectPortal>
                      </Select>
                    )}
                  />
                </VStack>

                {/* Save Button */}
                <Button
                  variant="solid"
                  action="primary"
                  size="md"
                  onPress={() => handleSubmit(onSubmit)()}
                  isDisabled={!isDirty || isSaving}
                >
                  {isSaving ? (
                    <ButtonSpinner color={Colors.white} />
                  ) : (
                    <Save size={18} color={IconColors.white} />
                  )}
                  <ButtonText className="ml-2">
                    {isSaving ? t("common.status.saving") : t("common.buttons.save")}
                  </ButtonText>
                </Button>
              </VStack>
            </Card>
          )}

          {/* Join Requests (Creator only; renders nothing when there are none) */}
          {isCreator && <JoinRequestsSection groupId={id!} showDialog={showDialog} />}

          {/* Invitations you sent (Creator only; renders nothing when there are none) */}
          {isCreator && <SentInvitationsSection groupId={id!} showDialog={showDialog} />}

          {/* Invite Link Section (Creator only) */}
          {isCreator && (
            <VStack space="sm">
              <InviteLinkSection
                groupId={id!}
                groupName={group.name}
                inviteToken={group.inviteToken}
                onTokenUpdated={refetchGroup}
              />
              <Button
                variant="outline"
                action="primary"
                onPress={() => router.push(`/group-detail/${id}/invite`)}
                accessibilityLabel={t("groups.invitations.invitePeople")}
                accessibilityHint={t("groups.invitations.invitePeopleHint")}
              >
                <UserPlus size={16} color={IconColors.primary} />
                <ButtonText className="ml-1">{t("groups.invitations.invitePeople")}</ButtonText>
              </Button>
            </VStack>
          )}

          {/* Members Section */}
          <VStack space="sm">
            <HStack space="sm" className="items-center">
              <Users size={18} color={IconColors.default} />
              <Text className="font-medium text-typography-900">
                {t("groups.settings.members")}
              </Text>
              <Text className="text-sm text-typography-500">
                ({(members as GroupMember[])?.length || 0})
              </Text>
              {isLoadingMembers && <Spinner size="small" />}
            </HStack>

            <GroupMembersList
              members={(members as GroupMember[]) || []}
              currentUserId={user?.id}
              creatorId={group.createdBy}
              isCreator={isCreator}
              onRemoveMember={handleRemoveMember}
              isRemoving={isRemovingMember}
            />
          </VStack>

          {/* Leave Group Section */}
          <Card variant="outline" size="md" className="border-error-200">
            <VStack space="sm">
              <Text className="font-medium text-error-600">{t("groups.settings.dangerZone")}</Text>
              <Text className="text-sm text-typography-500">
                {isCreator
                  ? t("groups.settings.leaveCreatorWarning")
                  : t("groups.settings.leaveWarning")}
              </Text>
              <Button
                variant="outline"
                action="negative"
                size="md"
                onPress={handleLeaveGroup}
                isDisabled={isLeaving}
              >
                {isLeaving ? (
                  <ButtonSpinner color={Colors.error[600]} />
                ) : (
                  <LogOut size={18} color={IconColors.error} />
                )}
                <ButtonText className="ml-2">{t("groups.settings.leave")}</ButtonText>
              </Button>
            </VStack>
          </Card>
        </VStack>
      </ScrollView>

      {/* Alert Dialog */}
      <AlertDialog isOpen={dialog.isOpen} onClose={closeDialog} size="md">
        <AlertDialogBackdrop />
        <AlertDialogContent>
          <AlertDialogHeader>
            <Heading
              size="lg"
              className={dialog.type === "destructive" ? "text-error-600" : "text-typography-950"}
            >
              {dialog.title}
            </Heading>
          </AlertDialogHeader>
          <AlertDialogBody className="mb-4 mt-3">
            <Text size="sm" className="text-typography-500">
              {dialog.message}
            </Text>
          </AlertDialogBody>
          <AlertDialogFooter className="gap-3">
            {dialog.onConfirm ? (
              <>
                <Button
                  variant="outline"
                  action="secondary"
                  onPress={closeDialog}
                  className="flex-1"
                >
                  <ButtonText>{t("common.buttons.cancel")}</ButtonText>
                </Button>
                <Button
                  action={dialog.type === "destructive" ? "negative" : "primary"}
                  onPress={() => {
                    dialog.onConfirm?.();
                    closeDialog();
                  }}
                  className="flex-1"
                >
                  <ButtonText>
                    {dialog.type === "destructive"
                      ? t("common.buttons.confirm")
                      : t("common.buttons.ok")}
                  </ButtonText>
                </Button>
              </>
            ) : (
              <Button action="primary" onPress={closeDialog} className="flex-1">
                <ButtonText>{t("common.buttons.ok")}</ButtonText>
              </Button>
            )}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </GestureHandlerRootView>
  );
}
