import { QueryClient } from '@tanstack/react-query';

/**
 * App-wide query client. Defaults are tuned for a session-only, in-memory
 * mock: data is fresh for a minute, we retry once (a real network blips), and
 * we don't refetch on window focus because there's no window in RN. Extracted
 * so tests can spin up their own client with retries disabled.
 */
export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        gcTime: 5 * 60_000,
        retry: 1,
        refetchOnWindowFocus: false,
      },
      mutations: {
        retry: 0,
      },
    },
  });
}
