/**
 * Offline Data Provider
 *
 * Provides offline-first data capabilities to the mobile app:
 * - Initializes and manages SQLite database
 * - Creates and exposes SyncManager for data synchronization
 * - Tracks network status and triggers syncs on reconnection
 * - Provides sync state and controls to child components
 */

import type { NetInfoState } from "@react-native-community/netinfo";
import NetInfo from "@react-native-community/netinfo";
import { useQueryClient } from "@tanstack/react-query";
import type * as SQLite from "expo-sqlite";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { AppStateStatus } from "react-native";
import { AppState, Platform } from "react-native";

import { logger } from "@/lib/logger";

import { initializeDatabase } from "./init";
import { getPrefixesToRefreshAfterSync } from "./query-keys";
import type { SyncManager } from "./sync/sync-manager";
import { createSyncManager, type SyncOptions, type SyncResult } from "./sync/sync-manager";
import { getQueueStats } from "./sync-queue";

// =============================================================================
// Types
// =============================================================================

export type SyncStatus = "idle" | "syncing" | "error" | "offline";

/**
 * What kicked off the current sync.
 * "auto" covers background syncs (app start, coming online, foregrounding);
 * "manual" covers user gestures like pull-to-refresh.
 * Consumers use this to avoid showing two progress indicators for one sync.
 */
export type SyncTrigger = "auto" | "manual";

export interface OfflineContextType {
  /** Whether the database is initialized and ready */
  isReady: boolean;
  /** Whether the device is currently online */
  isOnline: boolean;
  /** Current sync status */
  syncStatus: SyncStatus;
  /** What kicked off the most recent sync */
  syncTrigger: SyncTrigger;
  /** Last sync result (if any) */
  lastSyncResult: SyncResult | null;
  /** Number of pending operations in the sync queue */
  pendingCount: number;
  /** Last time a sync was completed */
  lastSyncAt: Date | null;
  /** The festival this user's last successful pull loaded into the local caches */
  pulledFestivalId: string | null;
  /** Error message if sync failed */
  error: string | null;
  /** Trigger a sync (defaults to the "auto" trigger) */
  sync: (options?: SyncOptions & { trigger?: SyncTrigger }) => Promise<SyncResult>;
  /** Abort any in-progress sync */
  abortSync: () => void;
  /** Get the database instance (throws if not ready) */
  getDb: () => SQLite.SQLiteDatabase;
  /** Get the SyncManager instance (throws if not ready) */
  getSyncManager: () => SyncManager;
  /** Refresh pending count from database */
  refreshPendingCount: () => Promise<void>;
  /** Whether offline mode is being simulated (for testing) */
  isSimulatingOffline: boolean;
  /** Toggle simulated offline mode (for testing) */
  setSimulateOffline: (value: boolean) => void;
}

// =============================================================================
// Constants
// =============================================================================

/** Minimum time between automatic syncs (5 minutes) */
const MIN_SYNC_INTERVAL = 5 * 60 * 1000;

/** Delay before syncing after coming online (2 seconds) */
const ONLINE_SYNC_DELAY = 2000;

// =============================================================================
// Context
// =============================================================================

export const OfflineContext = createContext<OfflineContextType | undefined>(undefined);

// =============================================================================
// Provider Component
// =============================================================================

interface OfflineDataProviderProps {
  children: ReactNode;
  /** Festival ID for scoped sync (required for user data) */
  festivalId?: string;
  /** User ID for user-scoped data */
  userId?: string;
  /** Disable automatic sync on app foreground */
  disableAutoSync?: boolean;
}

export function OfflineDataProvider({
  children,
  festivalId,
  userId,
  disableAutoSync = false,
}: OfflineDataProviderProps) {
  const queryClient = useQueryClient();

  // State
  const [isReady, setIsReady] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [simulateOffline, setSimulateOffline] = useState(false);

  // Effective online status (respects simulation for testing)
  const effectiveIsOnline = isOnline && !simulateOffline;
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("idle");
  const [syncTrigger, setSyncTrigger] = useState<SyncTrigger>("auto");
  const [lastSyncResult, setLastSyncResult] = useState<SyncResult | null>(null);
  const [pendingCount, setPendingCount] = useState(0);
  const [lastSyncAt, setLastSyncAt] = useState<Date | null>(null);
  const [pulledFestivalId, setPulledFestivalId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Refs for stable references
  const syncManagerRef = useRef<SyncManager | null>(null);
  const dbRef = useRef<SQLite.SQLiteDatabase | null>(null);
  const lastSyncTimeRef = useRef<number>(0);
  // The festival of the most recent sync that actually started, success or not
  const attemptedFestivalIdRef = useRef<string | undefined>(undefined);
  // Settles once the sync that is running now is completely done
  const activeSyncRef = useRef<Promise<void> | null>(null);
  const appStateRef = useRef(AppState.currentState);

  // The provider outlives sign-out, which clears the local rows, so the next
  // user's first sync must not be throttled or skipped by the previous user's.
  // Declared before the sync effects so it runs first in the same commit.
  useEffect(() => {
    lastSyncTimeRef.current = 0;
    attemptedFestivalIdRef.current = undefined;
    setPulledFestivalId(null);
  }, [userId]);

  // Initialize database on mount
  useEffect(() => {
    let mounted = true;

    async function init() {
      try {
        logger.debug("[OfflineProvider] Initializing database...");
        const db = await initializeDatabase();

        if (!mounted) {
          // Don't close the database - React Strict Mode will remount
          // and the new instance needs the database connection
          logger.debug("[OfflineProvider] Unmounted during init, skipping setup");
          return;
        }

        dbRef.current = db;
        syncManagerRef.current = createSyncManager(db);

        // Get initial pending count
        const stats = await getQueueStats(db);
        if (mounted) {
          setPendingCount(stats.pending + stats.failed);
          setIsReady(true);
          logger.debug("[OfflineProvider] Database ready");
        }
      } catch (err) {
        logger.error("[OfflineProvider] Initialization failed:", err);
        if (mounted) {
          setError(err instanceof Error ? err.message : "Failed to initialize database");
        }
      }
    }

    init();

    return () => {
      mounted = false;
      // Note: We don't close the database here as it may be used elsewhere
      // Database cleanup happens on app termination
    };
  }, []);

  // Refresh pending count (defined first since performSync uses it)
  const refreshPendingCount = useCallback(async () => {
    if (!dbRef.current) return;

    try {
      const stats = await getQueueStats(dbRef.current);
      setPendingCount(stats.pending + stats.failed);
    } catch (err) {
      logger.error("[OfflineProvider] Failed to refresh pending count:", err);
    }
  }, []);

  // Perform sync operation (defined before useEffects that depend on it)
  const performSync = useCallback(
    async ({
      trigger = "auto",
      ...options
    }: SyncOptions & { trigger?: SyncTrigger }): Promise<SyncResult> => {
      // A requested sync waits its turn instead of being dropped: the running one
      // may have read the rows before the change this one is for
      while (trigger === "manual" && activeSyncRef.current) {
        await activeSyncRef.current;
      }

      if (!syncManagerRef.current) {
        return {
          success: false,
          direction: options.direction ?? "both",
          pulled: 0,
          pushed: 0,
          failed: 0,
          errors: ["SyncManager not initialized"],
          duration: 0,
        };
      }

      if (!effectiveIsOnline) {
        return {
          success: false,
          direction: options.direction ?? "both",
          pulled: 0,
          pushed: 0,
          failed: 0,
          errors: ["Device is offline"],
          duration: 0,
        };
      }

      // The SyncManager rejects concurrent syncs, so bail out before touching any
      // state. Stamping the trigger here would hand the in-flight sync's indicator
      // to the wrong owner (e.g. a background push flipping a pull-to-refresh to
      // "auto" mid-gesture), and the call is about to bounce regardless.
      if (syncManagerRef.current.syncing) {
        return {
          success: false,
          direction: options.direction ?? "both",
          pulled: 0,
          pushed: 0,
          failed: 0,
          errors: ["Sync already in progress"],
          duration: 0,
        };
      }

      let markDone = () => {};
      const activeSync = new Promise<void>((resolve) => {
        markDone = resolve;
      });
      activeSyncRef.current = activeSync;
      attemptedFestivalIdRef.current = options.festivalId;
      setSyncTrigger(trigger);
      setSyncStatus("syncing");
      setError(null);

      try {
        const result = await syncManagerRef.current.sync(options);

        setLastSyncResult(result);
        // Only a sync that actually landed data may start the throttle window.
        // Stamping on failure lets a broken sync suppress the retry that would
        // have fixed it — for MIN_SYNC_INTERVAL, over stale rows shown as truth.
        if (result.success) {
          lastSyncTimeRef.current = Date.now();
          setLastSyncAt(new Date());
        }

        // Local caches re-read SQLite after a successful sync; highlights also
        // refresh after a partly failed one that still pushed writes
        await Promise.all(
          getPrefixesToRefreshAfterSync(result).map((prefix) =>
            queryClient.invalidateQueries({ queryKey: [prefix] }),
          ),
        );
        if (result.success && result.direction !== "push" && options.festivalId) {
          setPulledFestivalId(options.festivalId);
        }

        // Before leaving "syncing": the bar reads idle plus a stale count as
        // "N pending", which flashed between the mug and the bar disappearing.
        await refreshPendingCount();

        if (result.success) {
          setSyncStatus("idle");
        } else if (result.errors.length === 1 && result.errors[0] === "Sync already in progress") {
          // Concurrent sync attempt is not a real error — silently ignore
        } else {
          setSyncStatus("error");
          setError(result.errors.join(", ") || "Sync failed");
        }

        return result;
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : "Unknown sync error";
        setSyncStatus("error");
        setError(errorMsg);

        return {
          success: false,
          direction: options.direction ?? "both",
          pulled: 0,
          pushed: 0,
          failed: 0,
          errors: [errorMsg],
          duration: 0,
        };
      } finally {
        if (activeSyncRef.current === activeSync) {
          activeSyncRef.current = null;
        }
        markDone();
      }
    },
    [effectiveIsOnline, refreshPendingCount, queryClient],
  );

  // Manual sync trigger
  const sync = useCallback(
    async (options?: SyncOptions & { trigger?: SyncTrigger }): Promise<SyncResult> => {
      return performSync({
        festivalId,
        userId,
        direction: "both",
        ...options,
      });
    },
    [festivalId, userId, performSync],
  );

  // Abort sync
  const abortSync = useCallback(() => {
    if (syncManagerRef.current) {
      syncManagerRef.current.abort();
      setSyncStatus("idle");
    }
  }, []);

  // Get database instance
  const getDb = useCallback((): SQLite.SQLiteDatabase => {
    if (!dbRef.current) {
      throw new Error("Database not initialized. Wait for isReady to be true.");
    }
    return dbRef.current;
  }, []);

  // Get SyncManager instance
  const getSyncManager = useCallback((): SyncManager => {
    if (!syncManagerRef.current) {
      throw new Error("SyncManager not initialized. Wait for isReady to be true.");
    }
    return syncManagerRef.current;
  }, []);

  // Subscribe to network status changes
  useEffect(() => {
    if (Platform.OS === "web") {
      // On web, use navigator.onLine - schedule to avoid synchronous setState in effect
      const timeoutId = setTimeout(() => setIsOnline(navigator.onLine), 0);
      const handleOnline = () => setIsOnline(true);
      const handleOffline = () => setIsOnline(false);
      window.addEventListener("online", handleOnline);
      window.addEventListener("offline", handleOffline);
      return () => {
        clearTimeout(timeoutId);
        window.removeEventListener("online", handleOnline);
        window.removeEventListener("offline", handleOffline);
      };
    }

    // On native, use NetInfo
    const unsubscribe = NetInfo.addEventListener((state: NetInfoState) => {
      const online = state.isInternetReachable ?? state.isConnected ?? true;
      setIsOnline(online);

      // Update sync status when going offline
      if (!online) {
        setSyncStatus("offline");
      } else if (syncStatus === "offline") {
        setSyncStatus("idle");
      }
    });

    return () => unsubscribe();
  }, [syncStatus]);

  // Sync when coming back online
  useEffect(() => {
    if (!isReady || !effectiveIsOnline || disableAutoSync) return;
    if (syncStatus === "syncing") return;

    // Check if we should sync (respect minimum interval)
    const now = Date.now();
    if (now - lastSyncTimeRef.current < MIN_SYNC_INTERVAL) return;

    // Delay slightly to let network stabilize
    const timeoutId = setTimeout(() => {
      // userId is the auth gate: it is the restored session's user, so it stays
      // undefined until supabase-js finishes reading the session from storage.
      // Every pull needs a token, and festivalId can arrive first (the festival
      // cache falls back to its stored copy precisely when the unauthenticated
      // festivals fetch comes back empty), so festivalId alone would fire a
      // sync that cannot authenticate a single request.
      if (festivalId && userId) {
        performSync({ festivalId, userId, direction: "both" });
      }
    }, ONLINE_SYNC_DELAY);

    return () => clearTimeout(timeoutId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effectiveIsOnline, isReady, festivalId, userId, disableAutoSync, performSync]);

  // Sync when the festival changes. The throttle above stops re-pulling data the
  // device already has, but a newly selected festival's rows are not local yet,
  // so waiting out MIN_SYNC_INTERVAL leaves its screens empty. syncStatus is a
  // dependency so a switch made during an in-flight sync still gets its pull once
  // that sync settles; the attempted-festival check keeps a failing pull from
  // retrying in a loop.
  useEffect(() => {
    if (!isReady || !effectiveIsOnline || disableAutoSync) return;
    if (!festivalId || !userId || syncStatus === "syncing") return;
    // The session's first sync belongs to the effect above
    if (attemptedFestivalIdRef.current === undefined) return;
    if (festivalId === attemptedFestivalIdRef.current) return;

    performSync({ festivalId, userId, direction: "pull" });
  }, [isReady, effectiveIsOnline, disableAutoSync, festivalId, userId, syncStatus, performSync]);

  // Sync on app foreground
  useEffect(() => {
    if (Platform.OS === "web" || disableAutoSync) return;

    const subscription = AppState.addEventListener("change", (nextAppState: AppStateStatus) => {
      // App came to foreground
      if (appStateRef.current?.match(/inactive|background/) && nextAppState === "active") {
        // Check if we should sync
        const now = Date.now();
        if (
          isReady &&
          effectiveIsOnline &&
          festivalId &&
          userId &&
          now - lastSyncTimeRef.current >= MIN_SYNC_INTERVAL
        ) {
          performSync({ festivalId, userId, direction: "pull" });
        }
      }
      appStateRef.current = nextAppState;
    });

    return () => subscription.remove();
  }, [isReady, effectiveIsOnline, festivalId, userId, disableAutoSync, performSync]);

  // Context value - memoized to prevent unnecessary re-renders of consumers
  const contextValue: OfflineContextType = useMemo(
    () => ({
      isReady,
      isOnline: effectiveIsOnline,
      syncStatus,
      syncTrigger,
      lastSyncResult,
      pendingCount,
      lastSyncAt,
      pulledFestivalId,
      error,
      sync,
      abortSync,
      getDb,
      getSyncManager,
      refreshPendingCount,
      isSimulatingOffline: simulateOffline,
      setSimulateOffline,
    }),
    [
      isReady,
      effectiveIsOnline,
      syncStatus,
      syncTrigger,
      lastSyncResult,
      pendingCount,
      lastSyncAt,
      pulledFestivalId,
      error,
      sync,
      abortSync,
      getDb,
      getSyncManager,
      refreshPendingCount,
      simulateOffline,
      setSimulateOffline,
    ],
  );

  return <OfflineContext.Provider value={contextValue}>{children}</OfflineContext.Provider>;
}

// =============================================================================
// Hook
// =============================================================================

/**
 * Hook to access offline data capabilities.
 * Must be used within an OfflineDataProvider.
 */
export function useOffline(): OfflineContextType {
  const context = useContext(OfflineContext);
  if (context === undefined) {
    throw new Error("useOffline must be used within an OfflineDataProvider");
  }
  return context;
}

/**
 * Hook to check if offline mode is ready.
 * Safe to use outside of OfflineDataProvider (returns false).
 */
export function useOfflineReady(): boolean {
  const context = useContext(OfflineContext);
  return context?.isReady ?? false;
}

/**
 * Hook to check if device is online.
 * Safe to use outside of OfflineDataProvider (returns true).
 */
export function useIsOnline(): boolean {
  const context = useContext(OfflineContext);
  return context?.isOnline ?? true;
}

/**
 * Hook to get pending sync count.
 * Safe to use outside of OfflineDataProvider (returns 0).
 */
export function usePendingCount(): number {
  const context = useContext(OfflineContext);
  return context?.pendingCount ?? 0;
}

// Stable default context for when provider is unavailable
const DEFAULT_OFFLINE_CONTEXT: OfflineContextType = {
  isReady: false,
  isOnline: true,
  syncStatus: "idle",
  syncTrigger: "auto",
  lastSyncResult: null,
  pendingCount: 0,
  lastSyncAt: null,
  pulledFestivalId: null,
  error: null,
  sync: async () => ({
    success: false,
    direction: "both" as const,
    pulled: 0,
    pushed: 0,
    failed: 0,
    errors: ["OfflineDataProvider not available"],
    duration: 0,
  }),
  abortSync: () => {},
  getDb: () => {
    throw new Error("OfflineDataProvider not available");
  },
  getSyncManager: () => {
    throw new Error("OfflineDataProvider not available");
  },
  refreshPendingCount: async () => {},
  isSimulatingOffline: false,
  setSimulateOffline: () => {},
};

/**
 * Hook to safely access offline data capabilities.
 * Safe to use outside of OfflineDataProvider (returns defaults).
 * Use this when the component might render outside the provider context.
 */
export function useOfflineSafe(): OfflineContextType {
  const context = useContext(OfflineContext);
  // Return stable default if context unavailable, otherwise return context directly
  return context ?? DEFAULT_OFFLINE_CONTEXT;
}

/**
 * Fire-and-forget push sync with a single retry after 3s on failure.
 * No-op if offline or context unavailable.
 */
export function triggerBackgroundPush(offlineContext: OfflineContextType | undefined | null): void {
  if (!offlineContext?.isOnline) return;
  offlineContext
    .sync({ direction: "push" })
    .then((result) => {
      if (!result.success) {
        setTimeout(() => {
          offlineContext.sync({ direction: "push" }).catch(() => {});
        }, 3000);
      }
    })
    .catch(() => {});
}
