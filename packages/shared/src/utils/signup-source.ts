/** Who gets asked how they found the app. */

import { differenceInMilliseconds, parseISO } from "date-fns";
import { millisecondsInDay } from "date-fns/constants";

const SIGNUP_SOURCE_ASK_DAYS = 14;

export function isWithinSignupSourceWindow(
  accountCreatedAt: string | undefined,
  now: Date,
): boolean {
  if (!accountCreatedAt) {
    return false;
  }
  const accountAge = differenceInMilliseconds(now, parseISO(accountCreatedAt));
  return accountAge <= SIGNUP_SOURCE_ASK_DAYS * millisecondsInDay;
}

/**
 * Whether someone is in a group that another user created: then an invite
 * brought them here. Null, in and out, means unknown.
 */
export function cameThroughInvite(
  userId: string,
  groups: { createdBy: string }[] | null,
): boolean | null {
  if (groups === null) {
    return null;
  }
  return groups.some((group) => group.createdBy !== userId);
}
