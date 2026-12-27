"use server";

import "server-only";

import { redirect } from "next/navigation";

import { savePendingInvite } from "@/lib/pending-invite";

export async function continueInBrowser(token: string) {
  await savePendingInvite(token);
  redirect("/sign-up");
}
