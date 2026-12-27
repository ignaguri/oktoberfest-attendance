import "server-only";

import { buildGroupInviteUrl } from "@prostcounter/shared/utils";
import { cookies } from "next/headers";

const PENDING_INVITE_COOKIE = "pending_invite";
const PENDING_INVITE_MAX_AGE_SECONDS = 24 * 60 * 60;

/** Remembers a group invite while a signed-out visitor signs up or in. */
export async function savePendingInvite(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(PENDING_INVITE_COOKIE, token, {
    httpOnly: true,
    // Not "strict": Google and Apple come back as a cross-site navigation
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: PENDING_INVITE_MAX_AGE_SECONDS,
  });
}

/**
 * Clears the waiting invite and returns the path that joins it, or null.
 * The path is the page, not /api/join-group: Next fetches a server action's
 * redirect target itself, so the join would run inside that hidden request.
 */
export async function consumePendingInvite(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(PENDING_INVITE_COOKIE)?.value;
  if (!token) {
    return null;
  }

  cookieStore.delete(PENDING_INVITE_COOKIE);
  return buildGroupInviteUrl(token, "");
}
