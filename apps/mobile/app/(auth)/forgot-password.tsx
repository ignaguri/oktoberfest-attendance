import { zodResolver } from "@hookform/resolvers/zod";
import { type ResetPasswordFormData, resetPasswordSchema } from "@prostcounter/shared/schemas";
import { isCaptchaRejection } from "@prostcounter/shared/utils";
import { useRouter } from "expo-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AuthHeader, FormInput } from "@/components/auth";
import { Button, ButtonSpinner, ButtonText } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { useAuth } from "@/lib/auth/AuthContext";
import { useCaptcha } from "@/lib/auth/use-captcha";
import { IconColors } from "@/lib/constants/colors";

export default function ForgotPasswordScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { resetPassword } = useAuth();
  const { getToken, CaptchaModal } = useCaptcha();

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = async (data: ResetPasswordFormData) => {
    setIsLoading(true);
    setError(null);

    const captcha = await getToken();
    if (captcha.status === "cancelled") {
      // User dismissed the challenge. Not an error, just abort quietly.
      setIsLoading(false);
      return;
    }
    if (captcha.status === "error") {
      // Distinct from a cancel: the challenge could not run (the WebView failed
      // to load, the render threw). Aborting silently here would look like a
      // dead button, so say something.
      setError(t("auth.captcha.failed"));
      setIsLoading(false);
      return;
    }
    const captchaToken = captcha.status === "token" ? captcha.token : undefined;

    const { error: resetError } = await resetPassword(data.email, captchaToken);

    if (resetError) {
      setError(
        isCaptchaRejection(resetError)
          ? t("auth.captcha.updateRequired")
          : resetError.message || t("auth.forgotPassword.errors.generic"),
      );
      setIsLoading(false);
      return;
    }

    setSuccess(true);
    setIsLoading(false);
  };

  return (
    <SafeAreaView className="flex-1 bg-background-0">
      <KeyboardAvoidingView
        className="w-full max-w-content flex-1 self-center"
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          className="px-6"
        >
          {/* Header with Logo */}
          <View className="mb-6 mt-4">
            <AuthHeader size="sm" />
          </View>

          {/* Title */}
          <Text className="mb-2 text-center text-2xl font-bold text-typography-900">
            {t("auth.resetPassword.title")}
          </Text>

          {/* Description */}
          <Text className="mb-8 px-4 text-center text-typography-500">
            {t("auth.resetPassword.description")}
          </Text>

          {/* Success State */}
          {success ? (
            <View className="items-center">
              <View className="mb-6 w-full rounded-lg bg-success-50 p-4">
                <Text className="text-center text-success-700">
                  {t("auth.resetPassword.success")}
                </Text>
              </View>

              <Button
                action="primary"
                variant="solid"
                size="lg"
                onPress={() => router.replace("/(auth)/sign-in")}
                className="rounded-full px-8"
              >
                <ButtonText>{t("auth.resetPassword.backToSignIn")}</ButtonText>
              </Button>
            </View>
          ) : (
            <>
              {/* Error Message */}
              {error && (
                <View className="mb-4 rounded-lg bg-error-50 p-3">
                  <Text className="text-center text-error-600">{error}</Text>
                </View>
              )}

              {/* Form */}
              <View className="w-full">
                <FormInput
                  control={control}
                  name="email"
                  label={t("auth.resetPassword.emailLabel")}
                  placeholder={t("auth.resetPassword.emailPlaceholder")}
                  keyboardType="email-address"
                  autoComplete="email"
                  autoFocus
                  error={errors.email?.message}
                  disabled={isLoading}
                />

                {/* Send Instructions Button */}
                <Button
                  action="primary"
                  variant="solid"
                  size="lg"
                  onPress={() => handleSubmit(onSubmit)()}
                  disabled={isLoading}
                  className="mt-2 rounded-full"
                >
                  {isLoading ? (
                    <ButtonSpinner color={IconColors.white} />
                  ) : (
                    <ButtonText>{t("auth.resetPassword.submit")}</ButtonText>
                  )}
                </Button>
              </View>
            </>
          )}

          {/* Back to Sign In Link */}
          <View className="mt-8 items-center">
            <Pressable onPress={() => router.push("/(auth)/sign-in")}>
              <Text className="font-semibold text-primary-600">
                {t("auth.resetPassword.backToSignIn")}
              </Text>
            </Pressable>
          </View>

          {/* Spacer */}
          <View className="h-8" />
        </ScrollView>
      </KeyboardAvoidingView>

      <CaptchaModal />
    </SafeAreaView>
  );
}
