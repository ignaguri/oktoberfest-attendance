"use server";

import "server-only";

import { buildGroupInviteUrl } from "@prostcounter/shared/utils";
import { redirect } from "next/navigation";

import { savePendingLink } from "@/lib/pending-link";

const INVITE_MAX_AGE_SECONDS = 24 * 60 * 60;

export async function continueInBrowser(token: string) {
  // The page, not /api/join-group: Next fetches a server action's redirect target
  // itself, so the join would run inside that hidden request.
  await savePendingLink(buildGroupInviteUrl(token, ""), INVITE_MAX_AGE_SECONDS);
  redirect("/sign-up");
}
