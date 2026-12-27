import type { NotificationPermissionStatus } from "@/lib/auth/secure-storage";
import { LEGACY_FESTIVAL_ID, NO_FESTIVAL_ID } from "@/lib/notifications/launch-prompt";

export type NotificationAskTrigger = "friend_request" | "day_plan" | "group_join" | "drink_logged";

export interface ContextualAskState {
  declinesByFestival: Record<string, number>;
  /** ISO timestamp of the most recent decline, or null if never declined. */
  lastDeclinedAt: string | null;
}

export const EMPTY_CONTEXTUAL_ASK_STATE: ContextualAskState = {
  declinesByFestival: {},
  lastDeclinedAt: null,
};

/** Lets the action's own feedback (toast, sheet closing) settle before the dialog appears. */
export const CONTEXTUAL_ASK_OPEN_DELAY_MS = 600;

/** Translation sub-key under notifications.ask for each trigger. */
export const CONTEXTUAL_ASK_COPY_KEY = {
  friend_request: "friendRequest",
  day_plan: "dayPlan",
  group_join: "groupJoin",
  drink_logged: "drinkLogged",
} as const satisfies Record<NotificationAskTrigger, string>;

function isDeclineCounts(value: unknown): value is Record<string, number> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.values(value).every((count) => Number.isInteger(count) && count >= 0)
  );
}

/** Reads the stored state. Anything missing or malformed counts as never asked. */
export function parseContextualAskState(raw: string | null): ContextualAskState {
  if (!raw) {
    return EMPTY_CONTEXTUAL_ASK_STATE;
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return EMPTY_CONTEXTUAL_ASK_STATE;
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    return EMPTY_CONTEXTUAL_ASK_STATE;
  }
  const stored = parsed as Record<string, unknown>;
  const { lastDeclinedAt } = stored;
  // Older versions kept a single count, from Oktoberfest 2026
  const declinesByFestival = stored.declinesByFestival ?? {
    [LEGACY_FESTIVAL_ID]: stored.declineCount,
  };
  const isValidTimestamp =
    lastDeclinedAt === null ||
    (typeof lastDeclinedAt === "string" && !Number.isNaN(Date.parse(lastDeclinedAt)));
  if (!isDeclineCounts(declinesByFestival) || !isValidTimestamp) {
    return EMPTY_CONTEXTUAL_ASK_STATE;
  }
  return { declinesByFestival, lastDeclinedAt };
}

/** Without a selected festival, the highest count stands. */
export function countDeclinesFor(state: ContextualAskState, festivalId: string | null): number {
  if (festivalId === null) {
    return Math.max(0, ...Object.values(state.declinesByFestival));
  }
  return state.declinesByFestival[festivalId] ?? 0;
}

export function withDecline(
  state: ContextualAskState,
  festivalId: string | null,
  now: Date,
): ContextualAskState {
  const key = festivalId ?? NO_FESTIVAL_ID;
  return {
    declinesByFestival: {
      ...state.declinesByFestival,
      [key]: (state.declinesByFestival[key] ?? 0) + 1,
    },
    lastDeclinedAt: now.toISOString(),
  };
}

export type ContextualAskPrimaryOutcome = "registered" | "declined" | "opened_settings";

/**
 * What the dialog's primary button does. Denied can only be fixed in device
 * settings, and we cannot see what the user does there, so that path counts as
 * a decline; once notifications are on, no ask shows anyway.
 */
export async function runContextualAskPrimary(deps: {
  permissionStatus: NotificationPermissionStatus;
  requestPermission: () => Promise<boolean>;
  register: () => Promise<boolean>;
  openSettings: () => Promise<void>;
  recordDecline: () => Promise<void>;
}): Promise<ContextualAskPrimaryOutcome> {
  if (deps.permissionStatus === "denied") {
    await Promise.all([deps.openSettings(), deps.recordDecline()]);
    return "opened_settings";
  }
  const isGranted = await deps.requestPermission();
  if (!isGranted) {
    await deps.recordDecline();
    return "declined";
  }
  await deps.register();
  return "registered";
}
