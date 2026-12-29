import { parseConnectParams } from "@prostcounter/shared/game";
import type { Metadata } from "next";

import { ConnectGame } from "@/components/Game/ConnectGame";
import { createClient } from "@/utils/supabase/server";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

interface ConnectGamePageProps {
  searchParams: Promise<Record<"c" | "on" | "error", string | string[] | undefined>>;
}

/** Biergarten Rush's apps open this page, see parseConnectParams. */
export default async function ConnectGamePage({ searchParams }: ConnectGamePageProps) {
  const { c, on, error } = await searchParams;
  const request = parseConnectParams(c, on);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!request || !user) {
    return <ConnectGame request={request} signedInAs={null} />;
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("username")
    .eq("id", user.id)
    .maybeSingle();

  return (
    <ConnectGame
      request={error === "taken" ? null : request}
      signedInAs={profile?.username || user.email || ""}
      hasFailed={error === "failed"}
    />
  );
}
