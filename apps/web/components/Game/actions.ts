"use server";

import "server-only";

import { type CreateGameConnectCodeInput, CreateGameConnectCodeSchema } from "@prostcounter/shared";
import { connectGamePath } from "@prostcounter/shared/game";
import { redirect } from "next/navigation";

import { savePendingLink } from "@/lib/pending-link";

const CONNECT_MAX_AGE_SECONDS = 60 * 60;

export async function signInToConnect(request: CreateGameConnectCodeInput) {
  await savePendingLink(
    connectGamePath(CreateGameConnectCodeSchema.parse(request)),
    CONNECT_MAX_AGE_SECONDS,
  );
  redirect("/sign-in");
}
