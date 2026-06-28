import { useQuery } from '@tanstack/react-query';

import { fetchPractices } from '@/api/practices';
import { queryKeys } from '@/api/queryKeys';
import type { Practice } from '@/types/practice';

/**
 * Detail "query" for a single practice.
 *
 * Hook-boundary decision: the detail screen does NOT own a separate cache
 * entry. It subscribes to the exact same `practices.all` query as the list and
 * uses `select` to pick its row. One source of truth means:
 *   - tapping a card renders instantly (the list is already cached),
 *   - a mutation made here mutates the same array the list and summary read,
 *     so the change is visible across the tab/stack boundary with zero wiring,
 *   - there is no second cache to keep in sync (the classic source of "the
 *     detail says X but the list still says Y" bugs).
 *
 * Trade-off accepted: a cold deep-link to a detail refetches the whole list
 * rather than a single row. For 120 rows that is free, and it keeps the
 * architecture honest. If the dataset were large I'd add a per-id endpoint and
 * `setQueryData` to merge it back into the list — noted in the README.
 */
export function usePractice(id: string) {
  const query = useQuery({
    queryKey: queryKeys.practices.all,
    queryFn: fetchPractices,
    select: (data: Practice[]) => data.find((p) => p.id === id),
  });

  return query;
}
