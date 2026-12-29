import "server-only";

import { cookies } from "next/headers";

import { safeRedirectPath } from "@/lib/utils/safeRedirect";

const PENDING_LINK_COOKIE = "pending_link";

/**
 * Remembers a page that a signed-out visitor opened from a link, like a group
 * invite, while they sign up or in.
 */
export async function savePendingLink(path: string, maxAgeSeconds: number): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(PENDING_LINK_COOKIE, path, {
    httpOnly: true,
    // Not "strict": Google and Apple come back as a cross-site navigation
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: maxAgeSeconds,
  });
}

/** Clears the waiting page and returns its path, or null. */
export async function consumePendingLink(): Promise<string | null> {
  const cookieStore = await cookies();
  const path = safeRedirectPath(cookieStore.get(PENDING_LINK_COOKIE)?.value);
  if (path) {
    cookieStore.delete(PENDING_LINK_COOKIE);
  }
  return path;
}
