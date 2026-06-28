import { useQuery } from '@tanstack/react-query';

import { fetchPractices } from '@/api/practices';
import { queryKeys } from '@/api/queryKeys';

/**
 * List query. Thin on purpose — the interesting decisions (key, retry,
 * staleness) live here so screens never touch React Query config directly.
 * Screens consume `{ data, isPending, isError, refetch, isRefetching }` and
 * stay declarative.
 */
export function usePractices() {
  return useQuery({
    queryKey: queryKeys.practices.all,
    queryFn: fetchPractices,
  });
}
