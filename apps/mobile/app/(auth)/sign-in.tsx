import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "@prostcounter/shared/i18n";
import { isCaptchaRejection } from "@prostcounter/shared/utils";
import { type SignInFormData, signInSchema } from "@prostcounter/shared/schemas";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  AuthFooterLink,
  AuthHeader,
  BiometricEnablePrompt,
  BiometricPrompt,
  FormInput,
  OAuthButtons,
  OrDivider,
} from "@/components/auth";
import { Button, ButtonSpinner, ButtonText } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { useBiometrics } from "@/hooks/useBiometrics";
import { useAuth } from "@/lib/auth/AuthContext";
import { getStoredUserEmail } from "@/lib/auth/secure-storage";
import { useCaptcha } from "@/lib/auth/use-captcha";
import { IconColors } from "@/lib/constants/colors";

export default function SignInScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { signIn, signInWithGoogle, signInWithFacebook, signInWithApple, restoreSession } =
    useAuth();

  const {
    isAvailable: isBiometricAvailable,
    biometricType,
    isEnabled: isBiometricEnabled,
    isLoading: isBiometricLoading,
    authenticate: authenticateBiometric,
    enableBiometrics,
  } = useBiometrics();

  const { getToken, CaptchaModal } = useCaptcha();

  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isFacebookLoading, setIsFacebookLoading] = useState(false);
  const [isAppleLoading, setIsAppleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Biometric prompt states
  const [showBiometricPrompt, setShowBiometricPrompt] = useState(false);
  const [showBiometricEnablePrompt, setShowBiometricEnablePrompt] = useState(false);
  const [isBiometricAuthenticating, setIsBiometricAuthenticating] = useState(false);
  const [storedEmail, setStoredEmail] = useState<string | null>(null);

  // Track if biometric check has been performed to avoid race conditions
  const hasCheckedBiometric = useRef(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<SignInFormData>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  // Check for stored email and biometric availability on mount
  useEffect(() => {
    // Only run once when biometric state is loaded
    if (hasCheckedBiometric.current) return;
    if (isBiometricLoading) return; // Wait for loading to complete

    hasCheckedBiometric.current = true;

    const checkBiometric = async () => {
      const email = await getStoredUserEmail();
      setStoredEmail(email);

      // Show biometric prompt if available, enabled, and user has signed in before
      if (isBiometricAvailable && isBiometricEnabled && email) {
        setShowBiometricPrompt(true);
      }
    };

    checkBiometric();
  }, [isBiometricAvailable, isBiometricEnabled, isBiometricLoading]);

  const onSubmit = async (data: SignInFormData) => {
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

    const { error: signInError } = await signIn(data.email, data.password, captchaToken);

    if (signInError) {
      setError(
        isCaptchaRejection(signInError)
          ? t("auth.captcha.updateRequired")
          : t("auth.signIn.errors.invalidCredentials"),
      );
      setIsLoading(false);
      return;
    }

    // Show biometric enable prompt if available but not enabled
    if (isBiometricAvailable && !isBiometricEnabled) {
      setShowBiometricEnablePrompt(true);
      setIsLoading(false);
      return;
    }

    // Navigate to main app
    // @ts-ignore - Root route "/" works at runtime but isn't in typed routes with NativeTabs
    router.replace("/");
  };

  const handleBiometricAuth = async () => {
    setIsBiometricAuthenticating(true);
    setError(null);

    const { success, error: authError } = await authenticateBiometric();

    if (!success) {
      setIsBiometricAuthenticating(false);
      if (authError) setError(authError);
      setShowBiometricPrompt(false);
      return;
    }

    // Restore session to Supabase using stored tokens
    const { error: sessionError } = await restoreSession();
    setIsBiometricAuthenticating(false);

    if (sessionError) {
      // Check if it's an expired token error
      const isExpired =
        sessionError.message?.includes("expired") ||
        sessionError.message?.includes("invalid") ||
        sessionError.message?.includes("No stored session");

      setError(isExpired ? t("auth.biometric.sessionExpired") : t("auth.biometric.restoreFailed"));
      setShowBiometricPrompt(false);
      if (storedEmail) setValue("email", storedEmail);
      return;
    }

    // Session restored, proceed to app
    setShowBiometricPrompt(false);
    // @ts-ignore - Root route "/" works at runtime but isn't in typed routes with NativeTabs
    router.replace("/");
  };

  const handleUsePassword = () => {
    setShowBiometricPrompt(false);
    if (storedEmail) {
      setValue("email", storedEmail);
    }
  };

  const handleEnableBiometric = async () => {
    await enableBiometrics();
    setShowBiometricEnablePrompt(false);
    // @ts-ignore - Root route "/" works at runtime but isn't in typed routes with NativeTabs
    router.replace("/");
  };

  const handleSkipBiometric = () => {
    setShowBiometricEnablePrompt(false);
    // @ts-ignore - Root route "/" works at runtime but isn't in typed routes with NativeTabs
    router.replace("/");
  };

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    setError(null);
    const { error } = await signInWithGoogle();
    setIsGoogleLoading(false);

    if (error && error.message !== "Authentication was cancelled") {
      setError(t("auth.signIn.errors.providerFailed", { provider: "Google" }));
    }
  };

  const handleFacebookSignIn = async () => {
    setIsFacebookLoading(true);
    setError(null);
    const { error } = await signInWithFacebook();
    setIsFacebookLoading(false);

    if (error && error.message !== "Authentication was cancelled") {
      setError(t("auth.signIn.errors.providerFailed", { provider: "Facebook" }));
    }
  };

  const handleAppleSignIn = async () => {
    setIsAppleLoading(true);
    setError(null);
    const { error } = await signInWithApple();
    setIsAppleLoading(false);

    if (error && error.message !== "Authentication was cancelled") {
      setError(t("auth.signIn.errors.providerFailed", { provider: "Apple" }));
    }
  };

  const isAnyLoading = isLoading || isGoogleLoading || isFacebookLoading || isAppleLoading;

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
          <View className="mb-8 mt-4">
            <AuthHeader size="lg" tagline={t("auth.signIn.tagline")} />
          </View>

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
              label={t("auth.signIn.emailLabel")}
              placeholder={t("auth.signIn.emailPlaceholder")}
              keyboardType="email-address"
              autoComplete="email"
              autoFocus
              error={errors.email?.message}
              disabled={isAnyLoading}
            />

            <FormInput
              control={control}
              name="password"
              label={t("auth.signIn.passwordLabel")}
              placeholder={t("auth.signIn.passwordPlaceholder")}
              secureTextEntry
              autoComplete="password"
              error={errors.password?.message}
              disabled={isAnyLoading}
            />

            {/* Sign In Button */}
            <Button
              action="primary"
              variant="solid"
              size="lg"
              onPress={() => handleSubmit(onSubmit)()}
              disabled={isAnyLoading}
              className="mt-2 rounded-full"
            >
              {isLoading ? (
                <ButtonSpinner color={IconColors.white} />
              ) : (
                <ButtonText>{t("auth.signIn.submit")}</ButtonText>
              )}
            </Button>

            {/* Forgot Password Link */}
            <Pressable onPress={() => router.push("/(auth)/forgot-password")} className="mt-4 py-2">
              <Text className="text-center font-medium text-primary-600">
                {t("auth.signIn.forgotPassword")}
              </Text>
            </Pressable>
          </View>

          {/* Or Divider */}
          <OrDivider />

          {/* OAuth Buttons */}
          <OAuthButtons
            onGooglePress={handleGoogleSignIn}
            onFacebookPress={handleFacebookSignIn}
            onApplePress={handleAppleSignIn}
            isGoogleLoading={isGoogleLoading}
            isFacebookLoading={isFacebookLoading}
            isAppleLoading={isAppleLoading}
            disabled={isAnyLoading}
          />

          {/* Sign Up Link */}
          <AuthFooterLink
            prefix={t("auth.signIn.noAccount")}
            linkText={t("auth.signIn.signUpLink")}
            href="/(auth)/sign-up"
          />

          {/* Spacer */}
          <View className="h-8" />
        </ScrollView>

        {/* Biometric Prompt Modal */}
        <BiometricPrompt
          isOpen={showBiometricPrompt}
          onClose={() => setShowBiometricPrompt(false)}
          onAuthenticate={handleBiometricAuth}
          onUsePassword={handleUsePassword}
          biometricType={biometricType}
          isAuthenticating={isBiometricAuthenticating}
        />

        {/* Biometric Enable Prompt Modal */}
        <BiometricEnablePrompt
          isOpen={showBiometricEnablePrompt}
          onClose={handleSkipBiometric}
          onEnable={handleEnableBiometric}
          onSkip={handleSkipBiometric}
          biometricType={biometricType}
        />
      </KeyboardAvoidingView>

      <CaptchaModal />
    </SafeAreaView>
  );
}
