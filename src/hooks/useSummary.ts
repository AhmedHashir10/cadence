import { useMemo } from 'react';

import { usePractices } from '@/hooks/usePractices';
import { computeSummary, type Summary } from '@/utils/summary';

/**
 * Derived-state hook for the Summary tab. It reads the same `practices.all`
 * cache as the list (via `usePractices`) and memoises the pure `computeSummary`
 * over it. Because the cache is shared, marking a practice complete on the
 * Detail screen updates this the instant the user switches tabs — there is no
 * separate "summary" state to keep in sync.
 *
 * `useMemo` keyed on `data` means we only recompute when the underlying list
 * object actually changes identity (i.e. after a mutation), not on every
 * render — cheap, but the right habit for derived state over a list.
 */
export function useSummary(): { summary: Summary; isPending: boolean; isError: boolean } {
  const { data, isPending, isError } = usePractices();

  const summary = useMemo(() => computeSummary(data ?? []), [data]);

  return { summary, isPending, isError };
}
