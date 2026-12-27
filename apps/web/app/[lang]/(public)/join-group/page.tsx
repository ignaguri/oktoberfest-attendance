import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { InvitePage } from "@/components/JoinGroup/InvitePage";
import { JoinGroupRedirect } from "@/components/JoinGroup/JoinGroupRedirect";
import { createClient } from "@/utils/supabase/server";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

interface JoinGroupPageProps {
  searchParams: Promise<{ token?: string | string[] }>;
}

export default async function JoinGroupPage({ searchParams }: JoinGroupPageProps) {
  const { token } = await searchParams;
  if (typeof token !== "string" || !token) {
    redirect("/groups");
  }

  // Same check as /api/join-group: with a different one, the two could send a
  // visitor back and forth.
  const supabase = await createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  return session ? <JoinGroupRedirect token={token} /> : <InvitePage token={token} />;
}
