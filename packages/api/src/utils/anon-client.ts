import type { Database } from "@prostcounter/db";
import { createClient } from "@supabase/supabase-js";

/** For routes without a session. Row level security sees the caller as anon. */
export function createAnonClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    throw new Error("Supabase credentials not configured");
  }
  return createClient<Database>(url, anonKey, { auth: { persistSession: false } });
}
