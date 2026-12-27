/**
 * Provider-agnostic data layer interfaces
 *
 * This abstraction allows easy switching between different state management solutions:
 * - TanStack React Query (current)
 * - react-shared-states (future)
 * - Any other data fetching/caching solution
 *
 * Components should only import from this file and business logic hooks,
 * never directly from the underlying provider (React Query, etc.)
 */

export interface DataQueryResult<T = unknown> {
  /** The fetched data, null while loading or on error */
  data: T | null;
  /** Loading state indicator */
  loading: boolean;
  /** Error object if the query failed */
  error: Error | null;
  /** Manually refetch. Resolves when the refetch settles, so a caller can
   * scope a pull-to-refresh spinner to its own request rather than to every
   * background fetch the query makes. */
  refetch: () => Promise<void>;
  /** Whether this is the initial load */
  isInitialLoading?: boolean;
  /** Whether the data is stale and being refetched in background */
  isRefetching?: boolean;
}

export interface DataMutationResult<TData = unknown, TVariables = unknown> {
  /** Function to trigger the mutation */
  mutate: (variables: TVariables) => Promise<TData>;
  /** Function to trigger the mutation (alternative async interface) */
  mutateAsync: (variables: TVariables) => Promise<TData>;
  /** Loading state during mutation */
  loading: boolean;
  /** Error from the last mutation attempt */
  error: Error | null;
  /** Data returned from successful mutation */
  data: TData | null;
  /** Reset the mutation state */
  reset: () => void;
}

export interface DataQueryOptions {
  /** Whether the query should run automatically */
  enabled?: boolean;
  /** Garbage collection time in milliseconds */
  gcTime?: number;
  /** Stale time in milliseconds, or a function of the cached data */
  staleTime?: number | ((data: unknown) => number);
  /** Poll every N milliseconds while the query is mounted */
  refetchInterval?: number;
  /** Retry failed queries */
  retry?: boolean | number;
  /** Refetch on window focus */
  refetchOnWindowFocus?: boolean;
  /** Refetch on reconnect */
  refetchOnReconnect?: boolean;
}

export interface DataMutationOptions<TData = unknown, TVariables = unknown, TContext = unknown> {
  /** Called before mutation executes - use for optimistic updates */
  onMutate?: (variables: TVariables) => Promise<TContext> | TContext;
  /** Called on successful mutation */
  onSuccess?: (data: TData, variables: TVariables, context?: TContext) => void;
  /** Called on mutation error - use to rollback optimistic updates */
  onError?: (error: Error, variables: TVariables, context?: TContext) => void;
  /** Called when mutation settles (success or error) */
  onSettled?: (
    data: TData | null,
    error: Error | null,
    variables?: TVariables,
    context?: TContext,
  ) => void;
  /** "always" fails without a connection, instead of waiting until it is back */
  networkMode?: "online" | "always";
}

/**
 * Provider interface that must be implemented by each state management solution
 */
export interface DataProvider {
  useQuery: <T>(
    queryKey: readonly unknown[],
    queryFn: () => Promise<T>,
    options?: DataQueryOptions,
  ) => DataQueryResult<T>;

  useMutation: <TData, TVariables>(
    mutationFn: (variables: TVariables) => Promise<TData>,
    options?: DataMutationOptions<TData, TVariables>,
  ) => DataMutationResult<TData, TVariables>;

  /** `refetch: false` only marks queries stale, so mounted ones do not reload. */
  invalidateQueries: (queryKey?: readonly unknown[], options?: { refetch?: boolean }) => void;
  setQueryData: <T>(queryKey: readonly unknown[], data: T) => void;
  getQueryData: <T>(queryKey: readonly unknown[]) => T | undefined;
}
