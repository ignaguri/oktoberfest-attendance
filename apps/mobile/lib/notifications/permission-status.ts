import type { NotificationPermissionStatus } from "@/lib/auth/secure-storage";

/**
 * Android 13+ reports "denied" on a fresh install and after a first refusal,
 * although the OS dialog can still be shown.
 */
export function toPermissionStatus(response: {
  status: string;
  canAskAgain: boolean;
  granted: boolean;
}): NotificationPermissionStatus {
  if (response.status === "granted") {
    return "granted";
  }
  if (response.status === "denied") {
    return response.canAskAgain && !response.granted ? "undetermined" : "denied";
  }
  return "undetermined";
}
