import { SIGNUP_SOURCES, type SignupSource } from "@prostcounter/shared/analytics";
import { useTrack } from "@prostcounter/shared/analytics/react";
import { useAllUserGroups } from "@prostcounter/shared/hooks";
import { useTranslation } from "@prostcounter/shared/i18n";
import type { GroupWithMembers } from "@prostcounter/shared/schemas";
import { cameThroughInvite, isWithinSignupSourceWindow } from "@prostcounter/shared/utils";
import { X } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Pressable } from "react-native";

import { Card } from "@/components/ui/card";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { useAuth } from "@/lib/auth/AuthContext";
import { IconColors } from "@/lib/constants/colors";
import { closeSignupSource, isSignupSourceClosed } from "@/lib/signup-source/closed";
import { useTutorial } from "@/lib/tutorial";

/** Asks new users once how they found the app, unless an invite already tells. */
export function SignupSourceCard() {
  const { t } = useTranslation();
  const track = useTrack();
  const { user } = useAuth();
  const { isTutorialDue } = useTutorial();

  const userId = user?.id;
  const accountCreatedAt = user?.created_at;

  // The new user who can still be asked; until that is known the card stays hidden
  const [openForUserId, setOpenForUserId] = useState<string | null>(null);
  useEffect(() => {
    if (!userId || !isWithinSignupSourceWindow(accountCreatedAt, new Date())) {
      return;
    }
    let isCancelled = false;
    isSignupSourceClosed(userId).then((isClosed) => {
      if (!isCancelled) {
        setOpenForUserId(isClosed ? null : userId);
      }
    });
    return () => {
      isCancelled = true;
    };
  }, [userId, accountCreatedAt]);

  const isStillPossible = !!userId && openForUserId === userId && !isTutorialDue;

  const { data } = useAllUserGroups(isStillPossible);
  const groups = data as GroupWithMembers[] | null;

  if (!isStillPossible || cameThroughInvite(userId, groups) !== false) {
    return null;
  }

  const close = () => {
    setOpenForUserId(null);
    void closeSignupSource(userId);
  };

  const handleAnswer = (source: SignupSource) => {
    track("signup_source", { source });
    close();
  };

  const handleDismiss = () => {
    track("prompt_answered", { prompt: "signup_source", answer: "dismissed" });
    close();
  };

  return (
    <Card size="md" variant="elevated" className="p-4">
      <VStack space="sm">
        <HStack space="sm" className="items-center">
          <Text className="flex-1 text-base font-bold text-typography-900">
            {t("home.signupSource.title")}
          </Text>
          <Pressable
            onPress={handleDismiss}
            className="-my-2.5 -mr-3 h-[44px] w-[44px] items-center justify-center"
            accessibilityRole="button"
            accessibilityLabel={t("home.signupSource.dismiss")}
            accessibilityHint={t("home.signupSource.dismissHint")}
          >
            <X size={20} color={IconColors.default} />
          </Pressable>
        </HStack>
        <HStack space="sm" className="flex-wrap">
          {SIGNUP_SOURCES.map((source) => (
            <Pressable
              key={source}
              onPress={() => handleAnswer(source)}
              className="min-h-[44px] justify-center rounded-full border border-outline-300 px-4 py-2 active:bg-background-100"
              accessibilityRole="button"
              accessibilityLabel={t(`home.signupSource.options.${source}`)}
              accessibilityHint={t("home.signupSource.optionHint")}
            >
              <Text className="text-sm text-typography-900">
                {t(`home.signupSource.options.${source}`)}
              </Text>
            </Pressable>
          ))}
        </HStack>
      </VStack>
    </Card>
  );
}
