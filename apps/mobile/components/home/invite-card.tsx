import { useTrack } from "@prostcounter/shared/analytics/react";
import { useFestival } from "@prostcounter/shared/contexts";
import { QueryKeys } from "@prostcounter/shared/data";
import {
  useCarryOverCandidates,
  useFestivalCountdown,
  useIncomingGroupInvitations,
  useUserGroups,
} from "@prostcounter/shared/hooks";
import { useTranslation } from "@prostcounter/shared/i18n";
import type { GroupInvitation, GroupWithMembers } from "@prostcounter/shared/schemas";
import { useQueryClient } from "@tanstack/react-query";
import { useFocusEffect, useRouter } from "expo-router";
import { QrCode } from "lucide-react-native";
import { useCallback, useEffect, useState } from "react";

import { CreateGroupSheet } from "@/components/groups/create-group-sheet";
import { Button, ButtonText } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { useOpenNewGroup } from "@/hooks/useOpenNewGroup";
import { useAuth } from "@/lib/auth/AuthContext";
import { IconColors } from "@/lib/constants/colors";
import { useAdaptedAttendances } from "@/lib/database/adapted-hooks";
import { getInviteCardAction } from "@/lib/groups/invite-card";
import { dismissInviteCard, isInviteCardDismissed } from "@/lib/groups/invite-card-dismissal";

const COPY = {
  create: { body: "home.inviteCard.bodyCreate", action: "home.inviteCard.actionCreate" },
  open_groups: { body: "home.inviteCard.bodyGroups", action: "home.inviteCard.actionGroups" },
  show_qr: { body: "home.inviteCard.bodyQr", action: "home.inviteCard.actionQr" },
} as const;

/** Suggests starting a crew to someone who has logged a day but drinks alone in the app. */
export function InviteCard() {
  const { t } = useTranslation();
  const track = useTrack();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { currentFestival } = useFestival();
  const openNewGroup = useOpenNewGroup();
  const [isCreateSheetOpen, setIsCreateSheetOpen] = useState(false);

  const userId = user?.id;
  const festivalId = currentFestival?.id;
  const isFestivalLive = useFestivalCountdown(currentFestival)?.phase === "live";
  const liveFestivalId = isFestivalLive ? festivalId : undefined;

  const { data: attendances } = useAdaptedAttendances(liveFestivalId);
  const { data: groupsData } = useUserGroups(liveFestivalId);
  const groups = groupsData as GroupWithMembers[] | null;
  const { data: carryOverCandidates } = useCarryOverCandidates(liveFestivalId);
  const { data: invitationsData } = useIncomingGroupInvitations(isFestivalLive);
  const invitations = invitationsData as GroupInvitation[] | null;

  // Which festival the stored answer was read for; until then the card stays hidden
  const [shownFestivalId, setShownFestivalId] = useState<string | null>(null);
  useEffect(() => {
    if (!userId || !festivalId) {
      return;
    }
    let isCancelled = false;
    isInviteCardDismissed(userId, festivalId).then((isDismissed) => {
      if (!isCancelled) {
        setShownFestivalId(isDismissed ? null : festivalId);
      }
    });
    return () => {
      isCancelled = true;
    };
  }, [userId, festivalId]);

  const action = getInviteCardAction({
    isFestivalLive,
    hasLoggedDay: (attendances?.length ?? 0) > 0,
    isDismissed: shownFestivalId !== festivalId,
    groups,
    carryOverCount: carryOverCandidates?.length ?? null,
    invitationCount:
      invitations?.filter((invitation) => invitation.festivalId === festivalId).length ?? null,
  });
  const isVisible = action !== null;

  // Someone may have joined or invited this user since
  useFocusEffect(
    useCallback(() => {
      if (isVisible && festivalId) {
        void queryClient.invalidateQueries({
          queryKey: QueryKeys.userGroups("current", festivalId),
        });
        void queryClient.invalidateQueries({ queryKey: QueryKeys.groupInvitationsIncoming() });
      }
    }, [isVisible, festivalId, queryClient]),
  );

  if (!isFestivalLive || !userId || !festivalId) {
    return null;
  }

  const handleAccept = () => {
    if (!action) {
      return;
    }
    track("prompt_answered", { prompt: "invite_card", answer: "accepted" });
    switch (action.type) {
      case "create":
        setIsCreateSheetOpen(true);
        break;
      case "open_groups":
        router.navigate("/(tabs)/groups");
        break;
      case "show_qr":
        router.push(`/group-detail/${action.groupId}?showQr=1`);
        break;
    }
  };

  const handleDismiss = () => {
    track("prompt_answered", { prompt: "invite_card", answer: "dismissed" });
    setShownFestivalId(null);
    void dismissInviteCard(userId, festivalId);
  };

  const handleCreateSuccess = (groupId: string) => {
    setIsCreateSheetOpen(false);
    openNewGroup(groupId);
  };

  return (
    <>
      {action && (
        <Card size="md" variant="elevated" className="p-4">
          <VStack space="sm">
            <HStack space="sm" className="items-center">
              <QrCode size={22} color={IconColors.primary} />
              <Text className="flex-1 text-base font-bold text-typography-900">
                {t("home.inviteCard.title")}
              </Text>
            </HStack>
            <Text className="text-sm text-typography-600">
              {t(COPY[action.type].body, {
                name: action.type === "show_qr" ? action.groupName : undefined,
              })}
            </Text>
            <HStack space="sm" className="justify-end">
              <Button
                variant="link"
                onPress={handleDismiss}
                accessibilityLabel={t("home.inviteCard.dismiss")}
                accessibilityHint={t("home.inviteCard.dismissHint")}
              >
                <ButtonText>{t("home.inviteCard.dismiss")}</ButtonText>
              </Button>
              <Button onPress={handleAccept} accessibilityLabel={t(COPY[action.type].action)}>
                <ButtonText>{t(COPY[action.type].action)}</ButtonText>
              </Button>
            </HStack>
          </VStack>
        </Card>
      )}

      {/* Outside the card, which changes as soon as the group exists */}
      <CreateGroupSheet
        isOpen={isCreateSheetOpen}
        onClose={() => setIsCreateSheetOpen(false)}
        festivalId={festivalId}
        onSuccess={handleCreateSuccess}
      />
    </>
  );
}
