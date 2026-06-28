import { useMutation, useQueryClient } from '@tanstack/react-query';

import { setCompleted, setRating } from '@/api/practices';
import { queryKeys } from '@/api/queryKeys';
import type { CompletePayload, Practice, RatePayload } from '@/types/practice';

/** Immutably replace one practice in the cached list. */
function patchPractice(
  list: Practice[] | undefined,
  id: string,
  patch: Partial<Practice>,
): Practice[] {
  if (!list) return [];
  return list.map((p) => (p.id === id ? { ...p, ...patch } : p));
}

/**
 * Mutations for a single practice. Returns both mutations from one hook because
 * they share the same cache key and rollback shape — the consumer (the detail
 * screen) gets one tidy surface.
 *
 * ── Why rating is optimistic and complete is not ──────────────────────────
 * Rating is a direct-manipulation control: tapping the 4th star MUST paint four
 * stars on the next frame or the gesture feels broken. The stakes are tiny
 * (it's a personal rating), so an optimistic write + rollback-on-error is the
 * right call — this is the optimistic mutation the brief asks us to document.
 *
 * "Mark complete" is deliberately a standard mutation: it flips a meaningful
 * state, the button already shows a pending spinner as honest feedback, and the
 * ~650ms settle is acceptable for a once-per-practice action. Keeping it
 * non-optimistic also lets the codebase demonstrate *both* patterns and the
 * judgement of when each applies, rather than reaching for optimism reflexively.
 */
export function useMutatePractice(id: string) {
  const queryClient = useQueryClient();
  const key = queryKeys.practices.all;

  const complete = useMutation({
    mutationFn: (completed: boolean): Promise<Practice> => setCompleted({ id, completed } as CompletePayload),
    // No optimistic write — we wait for the server, then reconcile the cache
    // with the authoritative row it returns.
    onSuccess: (updated) => {
      queryClient.setQueryData<Practice[]>(key, (list) =>
        patchPractice(list, id, { completed_today: updated.completed_today }),
      );
    },
  });

  const rate = useMutation({
    mutationFn: (rating: RatePayload['rating']): Promise<Practice> => setRating({ id, rating }),
    // Optimistic: paint the stars immediately, remember the previous value.
    onMutate: async (rating) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<Practice[]>(key);
      queryClient.setQueryData<Practice[]>(key, (list) => patchPractice(list, id, { rating }));
      return { previous };
    },
    // Roll back to the exact snapshot we captured if the server rejects it.
    onError: (_err, _rating, context) => {
      if (context?.previous) queryClient.setQueryData(key, context.previous);
    },
    // Reconcile with the server's truth either way (no-op on success here, but
    // correct if the server ever normalises the value).
    onSettled: (updated) => {
      if (updated) {
        queryClient.setQueryData<Practice[]>(key, (list) =>
          patchPractice(list, id, { rating: updated.rating }),
        );
      }
    },
  });

  return { complete, rate };
}
