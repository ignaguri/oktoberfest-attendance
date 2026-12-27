/**
 * React Query implementation of the data provider abstraction
 *
 * This is the shared implementation used by both web and mobile apps.
 * Each platform wraps this with their specific setup (e.g., "use client" for Next.js).
 */

import {
  useQuery as useReactQuery,
  useMutation as useReactMutation,
  useQueryClient,
  type InvalidateQueryFilters,
  type UseQueryOptions,
  type UseMutationOptions,
} from "@tanstack/react-query";
import { useCallback } from "react";

import type {
  DataProvider,
  DataQueryResult,
  DataMutationResult,
  DataQueryOptions,
  DataMutationOptions,
} from "./types";

/**
 * Exported for testing only; not part of the package's public API
 * (deliberately not re-exported from `./index.ts`).
 */
export function mapQueryOptions(
  options?: DataQueryOptions,
): Omit<UseQueryOptions, "queryKey" | "queryFn"> {
  if (!options) return {};

  return {
    enabled: options.enabled,
    gcTime: options.gcTime,
    staleTime:
      typeof options.staleTime === "function"
        ? (query) => (options.staleTime as (data: unknown) => number)(query.state.data)
        : options.staleTime,
    // Conditional for the same reason as `retry` below: an explicit
    // `refetchInterval: undefined` would override a QueryClient default.
    ...(options.refetchInterval !== undefined ? { refetchInterval: options.refetchInterval } : {}),
    // Only forward `retry` when explicitly set. Emitting `retry: undefined`
    // would override the QueryClient default retry predicate.
    ...(options.retry !== undefined ? { retry: options.retry } : {}),
    refetchOnWindowFocus: options.refetchOnWindowFocus,
    refetchOnReconnect: options.refetchOnReconnect,
  };
}

function mapMutationOptions<TData, TVariables = unknown, TContext = unknown>(
  options?: DataMutationOptions<TData, TVariables, TContext>,
): UseMutationOptions<TData, Error, TVariables, TContext> {
  if (!options) return {};

  return {
    onMutate: options.onMutate,
    onSuccess: options.onSuccess,
    onError: options.onError,
    onSettled: (data, error, variables, context) =>
      options.onSettled?.(data ?? null, error, variables, context),
    ...(options.networkMode && { networkMode: options.networkMode }),
  };
}

/**
 * React Query implementation of useQuery
 */
export function useQuery<T>(
  queryKey: readonly unknown[],
  queryFn: () => Promise<T>,
  options?: DataQueryOptions,
): DataQueryResult<T> {
  const query = useReactQuery({
    queryKey,
    queryFn,
    ...mapQueryOptions(options),
  });

  return {
    data: (query.data ?? null) as T | null,
    loading: query.isLoading,
    error: query.error,
    refetch: async () => {
      await query.refetch();
    },
    isInitialLoading: query.isLoading && query.isFetching && !query.data,
    isRefetching: query.isFetching && !query.isLoading,
  };
}

/**
 * React Query implementation of useMutation
 */
export function useMutation<TData, TVariables, TContext = unknown>(
  mutationFn: (variables: TVariables) => Promise<TData>,
  options?: DataMutationOptions<TData, TVariables, TContext>,
): DataMutationResult<TData, TVariables> {
  const mutation = useReactMutation<TData, Error, TVariables, TContext>({
    mutationFn,
    ...mapMutationOptions<TData, TVariables, TContext>(options),
  });

  return {
    mutate: useCallback(
      async (variables: TVariables) => {
        return new Promise<TData>((resolve, reject) => {
          mutation.mutate(variables, {
            onSuccess: resolve,
            onError: reject,
          });
        });
      },
      [mutation],
    ),
    mutateAsync: useCallback(
      (variables: TVariables) => mutation.mutateAsync(variables),
      [mutation],
    ),
    loading: mutation.isPending,
    error: mutation.error,
    data: mutation.data ?? null,
    reset: mutation.reset,
  };
}

/** Exported for testing only, like `mapQueryOptions`. */
export function toInvalidateFilters(
  queryKey?: readonly unknown[],
  options?: { refetch?: boolean },
): InvalidateQueryFilters {
  const refetchType = options?.refetch === false ? "none" : "active";
  if (!queryKey) {
    return { refetchType };
  }

  return {
    refetchType,
    // Use predicate to match queries that start with the given key prefix
    predicate: (query) => {
      const actualKey = query.queryKey;
      if (!Array.isArray(actualKey) || actualKey.length < queryKey.length) {
        return false;
      }
      // Check if the query key starts with the provided prefix
      for (let i = 0; i < queryKey.length; i++) {
        if (actualKey[i] !== queryKey[i]) {
          return false;
        }
      }
      return true;
    },
  };
}

/**
 * Hook to access React Query client functions through abstraction
 */
export function useDataProvider(): DataProvider {
  const queryClient = useQueryClient();

  return {
    useQuery,
    useMutation,
    invalidateQueries: (queryKey, options) => {
      queryClient.invalidateQueries(toInvalidateFilters(queryKey, options));
    },
    setQueryData: <T>(queryKey: readonly unknown[], data: T) => {
      queryClient.setQueryData(queryKey, data);
    },
    getQueryData: <T>(queryKey: readonly unknown[]) => {
      return queryClient.getQueryData<T>(queryKey);
    },
  };
}

/**
 * Utility hook to invalidate queries
 */
export function useInvalidateQueries() {
  const { invalidateQueries } = useDataProvider();

  return useCallback(
    (queryKey?: readonly unknown[], options?: { refetch?: boolean }) => {
      invalidateQueries(queryKey, options);
    },
    [invalidateQueries],
  );
}

/**
 * Utility hook to set query data optimistically
 */
export function useSetQueryData() {
  const { setQueryData } = useDataProvider();

  return useCallback(
    <T>(queryKey: readonly unknown[], data: T) => {
      setQueryData(queryKey, data);
    },
    [setQueryData],
  );
}

/**
 * Utility hook to get cached query data
 */
export function useGetQueryData() {
  const { getQueryData } = useDataProvider();

  return useCallback(
    <T>(queryKey: readonly unknown[]) => {
      return getQueryData<T>(queryKey);
    },
    [getQueryData],
  );
}

/**
 * Utility hook to cancel queries (for optimistic updates)
 */
export function useCancelQueries() {
  const queryClient = useQueryClient();

  return useCallback(
    async (queryKey: readonly unknown[]) => {
      await queryClient.cancelQueries({ queryKey });
    },
    [queryClient],
  );
}
