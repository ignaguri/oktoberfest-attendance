import type { Database } from "@prostcounter/db";
import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";

import { SupabaseLocationRepository } from "../location.repository";

const HOUR_MS = 60 * 60 * 1000;
const POINT = { latitude: 48.13, longitude: 11.55, timestamp: new Date().toISOString() };

function createStubClient(session: { is_active: boolean; expires_at: string }) {
  const insert = vi.fn(() => Promise.resolve({ error: null }));
  const filters: Record<string, unknown> = {};
  const chain = {
    eq: (column: string, value: unknown) => {
      filters[column] = value;
      return chain;
    },
    single: () => {
      const isFilteredOut = "is_active" in filters && filters.is_active !== session.is_active;
      return Promise.resolve(
        isFilteredOut
          ? { data: null, error: { message: "0 rows" } }
          : { data: session, error: null },
      );
    },
  };
  const from = () => ({ select: () => chain, update: () => chain, insert });
  return { client: { from } as unknown as SupabaseClient<Database>, insert };
}

describe("updateLocation", () => {
  it.each([
    ["stores a point while the session runs", true, HOUR_MS, 1],
    ["stores nothing once the end has passed", true, -HOUR_MS, 0],
    ["stores nothing once the session is closed", false, -HOUR_MS, 0],
  ])("%s", async (_title, isActive, endsInMs, expectedInserts) => {
    const { client, insert } = createStubClient({
      is_active: isActive,
      expires_at: new Date(Date.now() + endsInMs).toISOString(),
    });

    await new SupabaseLocationRepository(client).updateLocation("session-1", "user-1", POINT);

    expect(insert).toHaveBeenCalledTimes(expectedInserts);
  });
});
