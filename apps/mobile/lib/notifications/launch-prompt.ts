import type { NotificationPermissionStatus } from "@/lib/auth/secure-storage";

/**
 * Oktoberfest 2026 in production. Answers stored before they were kept per
 * festival belong to it.
 */
export const LEGACY_FESTIVAL_ID = "b9c9014f-c3ea-4271-8943-230c08949062";

/** Stored when the prompt was answered before a festival was loaded. */
export const NO_FESTIVAL_ID = "none";

/** The festivals the launch prompt was answered for, stored comma-separated. */
export function parsePromptedFestivalIds(raw: string | null): string[] {
  if (!raw || raw === "false") {
    return [];
  }
  return raw === "true" ? [LEGACY_FESTIVAL_ID] : raw.split(",");
}

/** Shows on the first login, then once more per live or upcoming festival. */
export function shouldShowLaunchPrompt(input: {
  isAuthenticated: boolean;
  isWeb: boolean;
  isPermissionLoading: boolean;
  permissionStatus: NotificationPermissionStatus;
  promptedFestivalIds: string[];
  festivalId: string | null;
  isFestivalLiveOrUpcoming: boolean;
  hasAskedThisSession: boolean;
}): boolean {
  if (!input.isAuthenticated || input.isWeb || input.hasAskedThisSession) {
    return false;
  }
  if (input.isPermissionLoading || input.permissionStatus !== "undetermined") {
    return false;
  }
  if (input.promptedFestivalIds.length === 0) {
    return true;
  }
  return (
    input.isFestivalLiveOrUpcoming &&
    input.festivalId !== null &&
    !input.promptedFestivalIds.includes(input.festivalId)
  );
}
