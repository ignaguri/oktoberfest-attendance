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

interface OpenSheetOptions {
  tentId?: string;
  tentName?: string;
}

export interface PendingCrowdReport {
  tentIds: string[];
  /** A drink was logged: offer notifications once the crowd question is done. */
  shouldAskForPush: boolean;
}

interface QuickAttendanceContextType {
  /** Whether the sheet is currently open */
  isOpen: boolean;
  /** Tent ID to preselect when opening */
  preselectedTentId: string | undefined;
  /** Tent name to show (for immediate display before data loads) */
  preselectedTentName: string | undefined;
  /** Open the quick attendance sheet */
  openSheet: (options?: OpenSheetOptions) => void;
  /** Close the quick attendance sheet */
  closeSheet: () => void;
  /** Pending crowd report after attendance save (set by QuickAttendanceSheet) */
  pendingCrowdReport: PendingCrowdReport | null;
  /** Set pending crowd report data */
  setPendingCrowdReport: (data: PendingCrowdReport | null) => void;
  /** Whether to show the crowd report FAB (set by home screen) */
  showCrowdFab: boolean;
  /** Update crowd FAB visibility */
  setShowCrowdFab: (show: boolean) => void;
  /** Handler for crowd FAB press (set by home screen) */
  onCrowdFabPress: (() => void) | null;
  /** Set crowd FAB press handler */
  setOnCrowdFabPress: (handler: (() => void) | null) => void;
}

const QuickAttendanceContext = createContext<QuickAttendanceContextType | null>(null);

interface QuickAttendanceProviderProps {
  children: ReactNode;
}

/**
 * Provider for quick attendance sheet state.
 * Allows any component to open the sheet with optional preselected tent.
 */
export function QuickAttendanceProvider({ children }: QuickAttendanceProviderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [preselectedTentId, setPreselectedTentId] = useState<string | undefined>();
  const [preselectedTentName, setPreselectedTentName] = useState<string | undefined>();
  const [pendingCrowdReport, setPendingCrowdReport] = useState<PendingCrowdReport | null>(null);
  const [showCrowdFab, setShowCrowdFab] = useState(false);
  // Wrap function in object to prevent React from invoking it as a state updater
  const [crowdFabHandler, setCrowdFabHandler] = useState<{
    fn: (() => void) | null;
  }>({ fn: null });
  const setOnCrowdFabPress = useCallback((handler: (() => void) | null) => {
    setCrowdFabHandler({ fn: handler });
  }, []);
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (closeTimeoutRef.current) {
        clearTimeout(closeTimeoutRef.current);
      }
    };
  }, []);

  const openSheet = useCallback((options?: OpenSheetOptions) => {
    // Cancel any pending close cleanup
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setPreselectedTentId(options?.tentId);
    setPreselectedTentName(options?.tentName);
    setIsOpen(true);
  }, []);

  const closeSheet = useCallback(() => {
    setIsOpen(false);
    // Clear any existing timeout to prevent race conditions
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
    }
    // Clear preselected values after a delay to allow close animation
    closeTimeoutRef.current = setTimeout(() => {
      setPreselectedTentId(undefined);
      setPreselectedTentName(undefined);
      closeTimeoutRef.current = null;
    }, 300);
  }, []);

  const value = useMemo(
    () => ({
      isOpen,
      preselectedTentId,
      preselectedTentName,
      openSheet,
      closeSheet,
      pendingCrowdReport,
      setPendingCrowdReport,
      showCrowdFab,
      setShowCrowdFab,
      onCrowdFabPress: crowdFabHandler.fn,
      setOnCrowdFabPress,
    }),
    [
      isOpen,
      preselectedTentId,
      preselectedTentName,
      openSheet,
      closeSheet,
      pendingCrowdReport,
      showCrowdFab,
      crowdFabHandler,
      setOnCrowdFabPress,
    ],
  );

  return (
    <QuickAttendanceContext.Provider value={value}>{children}</QuickAttendanceContext.Provider>
  );
}

/**
 * Hook to access the quick attendance context.
 * Must be used within a QuickAttendanceProvider.
 */
export function useQuickAttendance(): QuickAttendanceContextType {
  const context = useContext(QuickAttendanceContext);
  if (!context) {
    throw new Error("useQuickAttendance must be used within a QuickAttendanceProvider");
  }
  return context;
}
