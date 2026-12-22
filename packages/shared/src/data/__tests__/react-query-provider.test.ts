import { QueryClient, QueryObserver } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";

import { mapQueryOptions, toInvalidateFilters } from "../react-query-provider";

/**
 * Regression test for the retry-clobber bug (PROST-COUNTER-86 follow-up).
 *
 * `mapQueryOptions` used to always emit `retry: options.retry`, even when the
 * caller's `DataQueryOptions` omitted `retry` entirely. Since `options.retry`
 * is `undefined` in that case, the resulting `retry: undefined` was spread
 * into `useQuery(...)`'s per-query options, which React Query merges *over*
 * the QueryClient's `defaultOptions.queries.retry`. An explicit `undefined`
 * wins over the default, silently discarding any custom retry predicate
 * (e.g. mobile's `shouldRetryQuery`) and falling back to React Query's
 * built-in default of 3 retries.
 */
describe("mapQueryOptions", () => {
  it("does not clobber the QueryClient's default retry predicate when retry is omitted", () => {
    const sentinelRetry = (failureCount: number) => failureCount < 1;

    const queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: sentinelRetry,
        },
      },
    });

    const mapped = mapQueryOptions({ staleTime: 30000 });

    const resolved = queryClient.defaultQueryOptions({
      queryKey: ["t"],
      queryFn: async () => 1,
      ...mapped,
    });

    expect(resolved.retry).toBe(sentinelRetry);
  });

  it("forwards refetchInterval, so a polling caller actually polls", () => {
    expect(mapQueryOptions({ refetchInterval: 30000 }).refetchInterval).toBe(30000);
  });

  // Asserting absence, not `toBeUndefined()`: the latter passes either way,
  // and an emitted `refetchInterval: undefined` would beat a QueryClient
  // default exactly as the retry case above does.
  it("omits refetchInterval entirely when the caller does not poll", () => {
    expect(mapQueryOptions({ staleTime: 30000 })).not.toHaveProperty("refetchInterval");
  });

  it("still forwards an explicit retry value, overriding the QueryClient default", () => {
    const queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: () => true,
        },
      },
    });

    const mapped = mapQueryOptions({ staleTime: 30000, retry: 5 });

    const resolved = queryClient.defaultQueryOptions({
      queryKey: ["t"],
      queryFn: async () => 1,
      ...mapped,
    });

    expect(resolved.retry).toBe(5);
  });

  it("forwards a data-dependent staleTime as a function of the cached data", () => {
    const mapped = mapQueryOptions({ staleTime: (data) => (data === "fresh" ? 1000 : 0) });
    const staleTime = mapped.staleTime as (query: { state: { data: unknown } }) => number;

    expect(staleTime({ state: { data: "fresh" } })).toBe(1000);
    expect(staleTime({ state: { data: "locked" } })).toBe(0);
  });
});

describe("toInvalidateFilters", () => {
  it.each([
    { title: "reloads a mounted query by default", options: undefined, fetches: 2 },
    { title: "does not reload it with refetch: false", options: { refetch: false }, fetches: 1 },
  ])("$title", async ({ options, fetches }) => {
    const queryClient = new QueryClient();
    const queryFn = vi.fn(async () => "group");
    const observer = new QueryObserver(queryClient, {
      queryKey: ["group", "g1", "members"],
      queryFn,
    });
    const unsubscribe = observer.subscribe(() => {});
    await vi.waitFor(() => expect(observer.getCurrentResult().data).toBe("group"));

    await queryClient.invalidateQueries(toInvalidateFilters(["group", "g1"], options));

    expect(queryFn).toHaveBeenCalledTimes(fetches);
    unsubscribe();
  });
});
