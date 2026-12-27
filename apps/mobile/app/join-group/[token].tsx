import { useFestival } from "@prostcounter/shared/contexts";
import { ErrorCodes } from "@prostcounter/shared/errors";
import { useJoinGroupByToken } from "@prostcounter/shared/hooks";
import { useTranslation } from "@prostcounter/shared/i18n";
import { useLocalSearchParams, useRouter } from "expo-router";
import { CheckCircle, Users, XCircle } from "lucide-react-native";
import { useEffect, useState } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { ScreenContent } from "@/components/navigation/screen-content";
import { useNotificationAsk } from "@/components/notifications/NotificationAskProvider";
import { Button, ButtonText } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { MugLoader } from "@/components/ui/mug-loader";
import { Text } from "@/components/ui/text";
import { View } from "@/components/ui/view";
import { VStack } from "@/components/ui/vstack";
import { useGroupFestivalSync } from "@/hooks/useGroupFestivalSync";
import { useAuth } from "@/lib/auth/AuthContext";
import { IconColors } from "@/lib/constants/colors";
import { useSyncRefresh } from "@/lib/database/adapted-hooks";

type JoinStatus = "loading" | "success" | "error" | "already_member";

interface JoinResult {
  groupId?: string;
  groupName?: string;
  groupFestivalId?: string;
  errorMessage?: string;
  canRetry?: boolean;
}

/**
 * Deep link handler for joining groups via invite token
 * URL format: prostcounter://join-group/TOKEN
 */
function JoinGroupContent() {
  const { t } = useTranslation();
  const router = useRouter();
  const { token } = useLocalSearchParams<{ token: string }>();
  const { isAuthenticated } = useAuth();
  const joinGroupByToken = useJoinGroupByToken();
  const { syncAndRefresh } = useSyncRefresh();
  const { currentFestival } = useFestival();
  const festivalId = currentFestival?.id;
  const { ask } = useNotificationAsk();

  const [status, setStatus] = useState<JoinStatus>("loading");
  const [result, setResult] = useState<JoinResult>({});

  // Coded API errors set `message` to the error code itself (NotFoundError
  // (ErrorCodes.INVALID_INVITE_TOKEN) sends message "INVALID_INVITE_TOKEN"), so
  // showing `error.message` leaks a raw code to the user. Translate via the
  // apiErrors map instead. i18next returns the key when it is missing, which is
  // how we detect an unmapped code without a defaultValue.
  const translateApiError = (error: any): string => {
    const code: string | undefined = error?.code;

    if (code) {
      const key = `apiErrors.${code}`;
      const translated = t(key);
      if (translated !== key) {
        return translated;
      }
    }

    return t("groups.deepLink.joinFailed");
  };

  const joinGroup = async () => {
    setStatus("loading");
    try {
      const response = await joinGroupByToken.mutateAsync(token);
      setStatus("success");
      ask("group_join");
      setResult({
        groupId: response.group.id,
        groupName: response.group.name,
        groupFestivalId: response.group.festivalId,
      });
    } catch (error: any) {
      const errorMessage = error?.message || "";

      // Check if user is already a member. This one stays a message check:
      // the API throws it as ConflictError with a human sentence and the
      // generic CONFLICT code, so there is no specific code to match on.
      if (errorMessage.toLowerCase().includes("already a member")) {
        setStatus("already_member");
        setResult({ errorMessage });
      } else {
        setStatus("error");
        setResult({
          errorMessage: translateApiError(error),
          canRetry: error?.code !== ErrorCodes.INVALID_INVITE_TOKEN,
        });
      }
    }
  };

  // Join group once signed in; NavigationGuard sends everyone else to sign-in
  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    if (!token) {
      setStatus("error");
      setResult({
        errorMessage: t("groups.deepLink.invalidToken"),
      });
      return;
    }

    joinGroup();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, isAuthenticated]);

  // The Groups tab only lists the selected festival's groups
  useGroupFestivalSync(result.groupId, result.groupFestivalId);

  // The Groups tab reads from local SQLite. Opened from a link, the festival can
  // load after the join, and a sync without one pulls nothing
  const isMember = status === "success" || status === "already_member";
  useEffect(() => {
    if (isMember && festivalId) {
      void syncAndRefresh();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMember, festivalId]);

  // dismissTo and not replace, see navigateToNotificationRoute
  const handleGoToGroups = () => {
    router.dismissTo("/(tabs)/groups");
  };

  const handleGoHome = () => {
    router.dismissTo("/(tabs)/home");
  };

  const handleViewGroup = () => {
    if (result.groupId) {
      // Opened from a link, nothing lies below this screen to go back to
      handleGoToGroups();
      router.push(`/group-detail/${result.groupId}`);
    }
  };

  // Loading state
  if (status === "loading") {
    return (
      <View className="flex-1 items-center justify-center bg-background-50 p-6">
        <VStack space="lg" className="items-center">
          <MugLoader />
          <Text className="text-center text-typography-500">{t("groups.deepLink.joining")}</Text>
        </VStack>
      </View>
    );
  }

  // Success state
  if (status === "success") {
    return (
      <View className="flex-1 items-center justify-center bg-background-50 p-6">
        <VStack space="xl" className="w-full items-center">
          <CheckCircle size={64} color={IconColors.success} />

          <VStack space="sm" className="items-center">
            <Heading size="xl" className="text-center text-typography-900">
              {t("groups.deepLink.successTitle")}
            </Heading>
            <Text className="text-center text-typography-500">
              {t("groups.deepLink.successMessage")}
            </Text>
            {result.groupName && (
              <Text className="text-center text-lg font-semibold text-primary-600">
                {result.groupName}
              </Text>
            )}
          </VStack>

          <VStack space="md" className="w-full">
            <Button
              variant="solid"
              action="primary"
              size="lg"
              className="w-full"
              onPress={handleViewGroup}
            >
              <ButtonText>{t("groups.deepLink.viewGroup")}</ButtonText>
            </Button>

            <Button
              variant="outline"
              action="secondary"
              size="lg"
              className="w-full"
              onPress={handleGoToGroups}
            >
              <ButtonText>{t("groups.deepLink.allGroups")}</ButtonText>
            </Button>
          </VStack>
        </VStack>
      </View>
    );
  }

  // Already a member state
  if (status === "already_member") {
    return (
      <View className="flex-1 items-center justify-center bg-background-50 p-6">
        <VStack space="xl" className="w-full items-center">
          <Users size={64} color={IconColors.primary} />

          <VStack space="sm" className="items-center">
            <Heading size="xl" className="text-center text-typography-900">
              {t("groups.deepLink.alreadyMemberTitle")}
            </Heading>
            <Text className="text-center text-typography-500">
              {t("groups.deepLink.alreadyMemberMessage")}
            </Text>
          </VStack>

          <VStack space="md" className="w-full">
            <Button
              variant="solid"
              action="primary"
              size="lg"
              className="w-full"
              onPress={handleGoToGroups}
            >
              <ButtonText>{t("groups.deepLink.viewYourGroups")}</ButtonText>
            </Button>

            <Button
              variant="outline"
              action="secondary"
              size="lg"
              className="w-full"
              onPress={handleGoHome}
            >
              <ButtonText>{t("groups.deepLink.goHome")}</ButtonText>
            </Button>
          </VStack>
        </VStack>
      </View>
    );
  }

  // Error state
  return (
    <View className="flex-1 items-center justify-center bg-background-50 p-6">
      <VStack space="xl" className="w-full items-center">
        <XCircle size={64} color={IconColors.error} />

        <VStack space="sm" className="items-center">
          <Heading size="xl" className="text-center text-error-600">
            {t("groups.deepLink.errorTitle")}
          </Heading>
          <Text className="text-center text-typography-500">{result.errorMessage}</Text>
        </VStack>

        <VStack space="md" className="w-full">
          {result.canRetry && (
            <Button
              variant="solid"
              action="primary"
              size="lg"
              className="w-full"
              onPress={joinGroup}
            >
              <ButtonText>{t("common.buttons.tryAgain")}</ButtonText>
            </Button>
          )}

          <Button
            variant={result.canRetry ? "outline" : "solid"}
            action={result.canRetry ? "secondary" : "primary"}
            size="lg"
            className="w-full"
            onPress={handleGoToGroups}
          >
            <ButtonText>{t("groups.deepLink.goToGroups")}</ButtonText>
          </Button>

          <Button
            variant="outline"
            action="secondary"
            size="lg"
            className="w-full"
            onPress={handleGoHome}
          >
            <ButtonText>{t("groups.deepLink.goHome")}</ButtonText>
          </Button>
        </VStack>
      </VStack>
    </View>
  );
}

export default function JoinGroupByTokenScreen() {
  return (
    // The root provider stops updating behind a full-screen modal, so folding would leave stale insets
    <SafeAreaProvider>
      <ScreenContent>
        <JoinGroupContent />
      </ScreenContent>
    </SafeAreaProvider>
  );
}
