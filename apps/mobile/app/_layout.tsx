import "../global.css";

import {
  FestivalProvider,
  useCanShowLaunchPopups,
  useFestival,
} from "@prostcounter/shared/contexts";
import { ApiClientProvider } from "@prostcounter/shared/data";
import { UnlockQueueProvider } from "@prostcounter/shared/hooks";
import { I18nextProvider } from "@prostcounter/shared/i18n";
import { i18n } from "@prostcounter/shared/i18n";
import {
  Stack,
  useGlobalSearchParams,
  usePathname,
  useRootNavigationState,
  useRouter,
  useSegments,
} from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ArrowUpCircle } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { Linking, Platform } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { vexo } from "vexo-analytics";

import { UnlockToastHost } from "@/components/achievements/unlock-toast-host";
import { ErrorBoundary } from "@/components/error-boundary";
import { FeedbackPromptHandler } from "@/components/feedback/feedback-prompt-handler";
import { useIsGameScreen } from "@/components/game/use-is-game-screen";
import { NotificationAskProvider } from "@/components/notifications/NotificationAskProvider";
import { NotificationPermissionPrompt } from "@/components/notifications/NotificationPermissionPrompt";
import { NovuAutoSubscriber } from "@/components/notifications/NovuAutoSubscriber";
import { FestivalSwitchPrompt } from "@/components/shared/festival-switch-prompt";
import { AndroidBrandedSplash, hideNativeSplash } from "@/components/splash/android-branded-splash";
import { SyncStatusBar } from "@/components/sync";
import { TutorialOverlay } from "@/components/tutorial";
import { GluestackUIProvider } from "@/components/ui";
import { UpdatePrompt } from "@/components/update/UpdatePrompt";
import { WatchInstallPrompt } from "@/components/watch/WatchInstallPrompt";
import { WatchBridge } from "@/components/WatchBridge";
import { useAppUpdate } from "@/hooks/useAppUpdate";
import { useSentryUserContext } from "@/hooks/useSentryUserContext";
import { useStoreUpdate } from "@/hooks/useStoreUpdate";
import { GlobalAlertProvider } from "@/lib/alerts";
import { TrackerProvider } from "@/lib/analytics/TrackerProvider";
import { apiClient } from "@/lib/api-client";
import { AuthProvider, useAuth } from "@/lib/auth/AuthContext";
import {
  hasPushRegistrationSynced,
  hasWatchInstallPromptBeenShown,
  setPushRegistrationSynced,
  setWatchInstallPromptShown,
} from "@/lib/auth/secure-storage";
import { IOS_APP_STORE_URL } from "@/lib/constants/app-store";
import { useFocusManager } from "@/lib/data/focus-manager-setup";
import { useOnlineManager } from "@/lib/data/online-manager-setup";
import { DataProvider } from "@/lib/data/query-client";
import {
  registerBackgroundSync,
  setBackgroundSyncContext,
  unregisterBackgroundSync,
} from "@/lib/database/background-sync";
import { OfflineDataProvider } from "@/lib/database/offline-provider";
import { mobileFestivalStorage } from "@/lib/festival-storage";
import {
  clearPendingInvite,
  getInviteTokenFromRoute,
  readPendingInvite,
  savePendingInvite,
} from "@/lib/groups/pending-invite";
import { initMobileI18n } from "@/lib/i18n";
import { LiveActivityController } from "@/lib/live-activity/LiveActivityController";
import { LocationProvider } from "@/lib/location";
import { logger } from "@/lib/logger";
import { defaultScreenOptions } from "@/lib/navigation/header-config";
import {
  configureNotificationHandler,
  setupNotificationListeners,
  useNotificationResponseNavigation,
} from "@/lib/notifications/handlers";
import {
  NotificationProvider,
  useNotificationContext,
} from "@/lib/notifications/NotificationContext";
import { NovuProviderWrapper } from "@/lib/notifications/NovuProvider";
import { shouldSyncPushRegistration } from "@/lib/notifications/push-registration-rules";
import { usePushRegistration } from "@/lib/notifications/usePushRegistration";
import { TutorialProvider } from "@/lib/tutorial";
import { useWatchStatus } from "@/lib/watch/useWatchStatus";

// Initialize Vexo analytics (native only, production only)
if (Platform.OS !== "web" && !__DEV__) {
  const vexoApiKey = process.env.EXPO_PUBLIC_VEXO_API_KEY;
  if (vexoApiKey) {
    vexo(vexoApiKey);
  }
}

// Prevent splash screen from auto-hiding (only on native)
if (Platform.OS !== "web") {
  const SplashScreen = require("expo-splash-screen");
  SplashScreen.preventAutoHideAsync().catch(() => {
    // Ignore errors - splash screen may not be available
  });
}

// Configure notification handler at module level (before app renders)
if (Platform.OS !== "web") {
  configureNotificationHandler();
}

// Navigation guard component
function NavigationGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const inviteToken = getInviteTokenFromRoute(
    segments,
    useGlobalSearchParams<{ token?: string }>(),
  );

  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === "(auth)";

    if (!isAuthenticated && !inAuthGroup) {
      if (inviteToken) {
        savePendingInvite(inviteToken);
      }
      router.replace("/(auth)/sign-in");
    } else if (isAuthenticated && inAuthGroup) {
      // @ts-ignore - Root route "/" works at runtime but isn't in typed routes with NativeTabs
      router.replace("/");
    }
  }, [isAuthenticated, isLoading, segments, router, inviteToken]);

  return <>{children}</>;
}

// True once the user is signed in and the router has settled. "/" is only
// ever the (tabs) index Redirect, and the auth group is about to be replaced by
// NavigationGuard, so routing from either would be clobbered right after.
function useCanNavigateAfterLaunch(): boolean {
  const { isAuthenticated, isLoading } = useAuth();
  const segments = useSegments();
  const pathname = usePathname();
  const rootNavigationState = useRootNavigationState();

  return (
    Platform.OS !== "web" &&
    !!rootNavigationState?.key &&
    !isLoading &&
    isAuthenticated &&
    segments[0] !== "(auth)" &&
    pathname !== "/"
  );
}

// Navigates on notification taps
function NotificationResponseHandler() {
  useNotificationResponseNavigation(useCanNavigateAfterLaunch());

  return null;
}

// Opens a group invite again that NavigationGuard had to send to sign-in
function PendingInviteHandler() {
  const canNavigate = useCanNavigateAfterLaunch();
  const router = useRouter();

  useEffect(() => {
    if (!canNavigate) {
      return;
    }

    // The router can move once more right after sign-in; the next run takes over
    let isCancelled = false;
    const openPendingInvite = async () => {
      const token = await readPendingInvite();
      if (!token || isCancelled) {
        return;
      }
      clearPendingInvite();
      router.push(`/join-group/${encodeURIComponent(token)}`);
    };
    openPendingInvite();

    return () => {
      isCancelled = true;
    };
  }, [canNavigate, router]);

  return null;
}

// Bridge component to connect OfflineDataProvider with Auth and Festival contexts
function OfflineDataBridge({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { currentFestival } = useFestival();

  return (
    <OfflineDataProvider festivalId={currentFestival?.id} userId={user?.id}>
      {children}
    </OfflineDataProvider>
  );
}

// Background sync handler - registers/unregisters background sync based on auth state
function BackgroundSyncHandler() {
  const { user, isAuthenticated } = useAuth();
  const { currentFestival } = useFestival();

  useEffect(() => {
    if (Platform.OS === "web") return;

    async function setupBackgroundSync() {
      if (isAuthenticated && user?.id && currentFestival?.id) {
        // Set context for background sync task
        await setBackgroundSyncContext(user.id, currentFestival.id);
        // Register background sync (15 minute interval)
        const registered = await registerBackgroundSync(15);
        if (registered) {
          logger.info("[BackgroundSync] Registered successfully");
        }
      } else if (!isAuthenticated) {
        // Unregister when user logs out
        await setBackgroundSyncContext(null, null);
        await unregisterBackgroundSync();
      }
    }

    setupBackgroundSync();
  }, [isAuthenticated, user?.id, currentFestival?.id]);

  return null;
}

// Auto-show notification permission prompt after first login
function NotificationPromptHandler() {
  const { isAuthenticated } = useAuth();
  const {
    hasPromptBeenShown,
    permissionStatus,
    isPermissionLoading,
    requestPermission,
    markPromptAsShown,
  } = useNotificationContext();
  const { register } = usePushRegistration();
  const [showPrompt, setShowPrompt] = useState(false);
  const canShowLaunchPopups = useCanShowLaunchPopups();
  const isGameScreen = useIsGameScreen();

  useEffect(() => {
    // Show prompt if user is authenticated, hasn't seen prompt, and permission is undetermined
    if (
      isAuthenticated &&
      !hasPromptBeenShown &&
      !isPermissionLoading &&
      permissionStatus === "undetermined" &&
      Platform.OS !== "web"
    ) {
      // Small delay to let the app settle after login
      const timer = setTimeout(() => setShowPrompt(true), 1000);
      return () => clearTimeout(timer);
    }
  }, [isAuthenticated, hasPromptBeenShown, isPermissionLoading, permissionStatus]);

  const handleEnable = async () => {
    setShowPrompt(false);
    const granted = await requestPermission();
    if (granted) {
      await register();
    }
  };

  const handleSkip = () => {
    setShowPrompt(false);
    markPromptAsShown();
  };

  return (
    <NotificationPermissionPrompt
      isOpen={showPrompt && canShowLaunchPopups && !isGameScreen}
      onClose={() => setShowPrompt(false)}
      onEnable={handleEnable}
      onSkip={handleSkip}
    />
  );
}

// One-time catch-up for devices that granted permission before the launch
// prompt registered with Novu. Runs once per signed-in user, silently. Keyed
// by user id (both the in-memory guard and the persisted flag) so a second
// user signing in on the same device still gets synced.
function PushRegistrationSync() {
  const { isAuthenticated, user } = useAuth();
  const { permissionStatus, isPermissionLoading } = useNotificationContext();
  const { register } = usePushRegistration();
  const lastAttemptedUserIdRef = useRef<string | null>(null);
  const userId = user?.id ?? null;

  useEffect(() => {
    if (
      !userId ||
      !shouldSyncPushRegistration({
        isAuthenticated,
        isPermissionLoading,
        permissionStatus,
        alreadySynced: false,
        isWeb: Platform.OS === "web",
        userId,
        lastAttemptedUserId: lastAttemptedUserIdRef.current,
      })
    ) {
      return;
    }
    lastAttemptedUserIdRef.current = userId;

    const syncOnce = async (currentUserId: string) => {
      if (await hasPushRegistrationSynced(currentUserId)) {
        return;
      }
      const registered = await register({ silent: true });
      if (registered) {
        await setPushRegistrationSynced(currentUserId);
      }
    };
    syncOnce(userId);
  }, [isAuthenticated, isPermissionLoading, permissionStatus, register, userId]);

  return null;
}

// Download OTA updates and reload at a safe moment (see useAppUpdate)
function OtaUpdateHandler() {
  useAppUpdate();
  return null;
}

// Prompt iPhone users with a paired Apple Watch (but no companion app installed)
// to install the ProstCounter watch companion. One-shot — once dismissed or
// opened, we never prompt again (persisted via SecureStore).
function WatchInstallPromptHandler() {
  const { isAuthenticated } = useAuth();
  const { isPaired, isInstalled } = useWatchStatus();
  const [hasBeenShown, setHasBeenShown] = useState<boolean | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const canShowLaunchPopups = useCanShowLaunchPopups();
  const isGameScreen = useIsGameScreen();

  useEffect(() => {
    if (Platform.OS !== "ios") return;
    hasWatchInstallPromptBeenShown()
      .then(setHasBeenShown)
      .catch((error) => {
        logger.warn("Failed to read watch install prompt state", { error });
        setHasBeenShown(false);
      });
  }, []);

  useEffect(() => {
    if (
      Platform.OS === "ios" &&
      isAuthenticated &&
      hasBeenShown === false &&
      isPaired === true &&
      isInstalled === false
    ) {
      const timer = setTimeout(() => setShowPrompt(true), 1000);
      return () => clearTimeout(timer);
    }
  }, [isAuthenticated, hasBeenShown, isPaired, isInstalled]);

  const dismiss = () => {
    setShowPrompt(false);
    setHasBeenShown(true);
    setWatchInstallPromptShown(true).catch(() => {});
  };

  const handleInstall = () => {
    Linking.openURL(IOS_APP_STORE_URL).catch(() => {});
    dismiss();
  };

  return (
    <WatchInstallPrompt
      isOpen={showPrompt && canShowLaunchPopups && !isGameScreen}
      onClose={dismiss}
      onInstall={handleInstall}
      onSkip={dismiss}
    />
  );
}

// Spelled out rather than built from a prefix so the keys stay greppable.
const STORE_UPDATE_COPY = {
  available: {
    titleKey: "update.storeAvailable.title",
    descriptionKey: "update.storeAvailable.description",
    primaryButtonKey: "update.storeAvailable.updateNow",
    dismissButtonKey: "update.storeAvailable.later",
  },
  required: {
    titleKey: "update.storeRequired.title",
    descriptionKey: "update.storeRequired.description",
    primaryButtonKey: "update.storeRequired.updateNow",
    dismissButtonKey: "update.storeRequired.later",
  },
} as const;

// Show prompt when a newer version has been published to the store
function StoreUpdatePromptHandler() {
  const { isStoreUpdateAvailable, isBelowMinimum, openStore } = useStoreUpdate();
  const [dismissed, setDismissed] = useState(false);
  const canShowLaunchPopups = useCanShowLaunchPopups();
  const isGameScreen = useIsGameScreen();

  const showPrompt = isStoreUpdateAvailable && !dismissed && canShowLaunchPopups && !isGameScreen;

  // A build below the supported floor cannot authenticate at all, so it gets
  // the blunter copy. Still dismissible: this warns, it does not lock the app.
  const copy = isBelowMinimum ? STORE_UPDATE_COPY.required : STORE_UPDATE_COPY.available;

  return (
    <UpdatePrompt
      isOpen={showPrompt}
      onClose={() => setDismissed(true)}
      onUpdate={openStore}
      icon={ArrowUpCircle}
      {...copy}
    />
  );
}

// Enrich Sentry user context with profile data (username)
function SentryUserContextHandler() {
  useSentryUserContext();
  return null;
}

export default function RootLayout() {
  const [isReady, setIsReady] = useState(false);

  // Setup React Query integrations with React Native
  useFocusManager(); // Enable refetchOnWindowFocus when app returns from background
  useOnlineManager(); // Pause queries when offline, resume when online

  useEffect(() => {
    async function prepare() {
      try {
        await initMobileI18n();
      } catch (error) {
        logger.error("Failed to initialize app", { error });
      } finally {
        setIsReady(true);
        // Android hides the native splash from AndroidBrandedSplash once the poster is drawn
        if (Platform.OS === "ios") {
          hideNativeSplash();
        }
      }
    }

    prepare();
  }, []);

  // Safety net: never leave the native splash up if the branded overlay fails to
  // mount. Only starts once the tree renders, so it can't expose the blank root.
  useEffect(() => {
    if (Platform.OS !== "android" || !isReady) {
      return;
    }
    const fallbackTimerId = setTimeout(hideNativeSplash, 4000);
    return () => clearTimeout(fallbackTimerId);
  }, [isReady]);

  // Setup notification listeners
  useEffect(() => {
    if (Platform.OS === "web") return;

    return setupNotificationListeners();
  }, []);

  if (!isReady) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <I18nextProvider i18n={i18n}>
          <ErrorBoundary>
            <DataProvider>
              <ApiClientProvider client={apiClient}>
                <AuthProvider>
                  <TrackerProvider>
                    <FestivalProvider storage={mobileFestivalStorage}>
                      <TutorialProvider>
                        {/* OfflineDataBridge must wrap GluestackUIProvider so that
                            portal-rendered content (Actionsheets, Modals) have access
                            to the OfflineDataProvider context */}
                        <OfflineDataBridge>
                          <GluestackUIProvider mode="light">
                            <UnlockQueueProvider>
                              <GlobalAlertProvider>
                                <NotificationProvider>
                                  <NovuProviderWrapper>
                                    <LocationProvider>
                                      <NotificationAskProvider>
                                        <NavigationGuard>
                                          <BackgroundSyncHandler />
                                          <SentryUserContextHandler />
                                          <NotificationResponseHandler />
                                          <PendingInviteHandler />
                                          <WatchBridge />
                                          <LiveActivityController />
                                          <NovuAutoSubscriber />
                                          <NotificationPromptHandler />
                                          <PushRegistrationSync />
                                          <OtaUpdateHandler />
                                          <StoreUpdatePromptHandler />
                                          <WatchInstallPromptHandler />
                                          <FeedbackPromptHandler />
                                          <FestivalSwitchPrompt />
                                          <TutorialOverlay />
                                          <Stack
                                            screenOptions={{
                                              headerShown: false,
                                              animation: "slide_from_right",
                                              ...defaultScreenOptions,
                                            }}
                                          >
                                            <Stack.Screen name="(auth)" />
                                            <Stack.Screen name="(tabs)" />
                                            <Stack.Screen
                                              name="notifications"
                                              options={{
                                                headerShown: false,
                                                presentation: "card",
                                              }}
                                            />
                                            <Stack.Screen
                                              name="settings"
                                              options={{
                                                headerShown: false,
                                                presentation: "card",
                                              }}
                                            />
                                            <Stack.Screen
                                              name="group-detail"
                                              options={{
                                                headerShown: false,
                                                presentation: "card",
                                              }}
                                            />
                                            <Stack.Screen
                                              name="friends"
                                              options={{
                                                headerShown: false,
                                                presentation: "card",
                                              }}
                                            />
                                            <Stack.Screen
                                              name="achievements"
                                              options={{
                                                headerShown: false,
                                                presentation: "card",
                                              }}
                                            />
                                            <Stack.Screen
                                              name="map"
                                              options={{
                                                headerShown: false,
                                                presentation: "card",
                                              }}
                                            />
                                            <Stack.Screen
                                              name="wrapped"
                                              options={{
                                                headerShown: false,
                                                presentation: "fullScreenModal",
                                              }}
                                            />
                                            <Stack.Screen
                                              name="play"
                                              options={{
                                                headerShown: false,
                                                // Not a modal: toasts would show behind it
                                                presentation: "card",
                                                animation: "fade",
                                                // A swipe from the edge must not end a run (iOS)
                                                gestureEnabled: false,
                                              }}
                                            />
                                            <Stack.Screen
                                              name="join-group/[token]"
                                              options={{
                                                headerShown: false,
                                                presentation: "fullScreenModal",
                                              }}
                                            />
                                            <Stack.Screen name="+not-found" />
                                          </Stack>
                                          {/* Rendered after Stack so the floating pill paints above screen content */}
                                          <SyncStatusBar />
                                          {/* Last so confetti paints over the sync pill; it is
                                              inset-0 but pointerEvents="none", so it blocks nothing. */}
                                          <UnlockToastHost />
                                          <AndroidBrandedSplash />
                                        </NavigationGuard>
                                      </NotificationAskProvider>
                                    </LocationProvider>
                                  </NovuProviderWrapper>
                                </NotificationProvider>
                              </GlobalAlertProvider>
                            </UnlockQueueProvider>
                          </GluestackUIProvider>
                        </OfflineDataBridge>
                      </TutorialProvider>
                    </FestivalProvider>
                  </TrackerProvider>
                </AuthProvider>
              </ApiClientProvider>
            </DataProvider>
          </ErrorBoundary>
          <StatusBar style="dark" />
        </I18nextProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
