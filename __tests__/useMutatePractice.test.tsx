import type { ReactNode } from 'react';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { useMutatePractice } from '@/hooks/useMutatePractice';
import { queryKeys } from '@/api/queryKeys';
import type { Practice } from '@/types/practice';

// Control the network from the test so we can hold a request "in flight".
jest.mock('@/api/practices', () => ({
  setRating: jest.fn(),
  setCompleted: jest.fn(),
}));
import { setRating } from '@/api/practices';
const mockedSetRating = setRating as jest.MockedFunction<typeof setRating>;

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

const basePractice: Practice = {
  id: 'p1',
  title: 'Box Breathing',
  description: 'Settle the nervous system.',
  duration_minutes: 5,
  category: 'breath',
  completed_today: true,
  rating: null,
};

// One client per test, torn down in afterEach so a settling mutation from one
// test can't notify (and corrupt the renderer) during the next one.
let queryClient: QueryClient;

async function setup(seed: Practice = basePractice) {
  queryClient = new QueryClient({
    defaultOptions: {
      // gcTime Infinity: in this hook test nothing *observes* the list query
      // (we only mount the mutation hook), so the cache entry we seed has no
      // observer — with a finite gcTime it would be collected the moment we
      // write it. Infinity keeps our optimistic write inspectable; afterEach
      // clears the client so nothing leaks into the next test.
      queries: { retry: false, gcTime: Infinity },
      mutations: { retry: false, gcTime: 0 },
    },
  });
  queryClient.setQueryData<Practice[]>(queryKeys.practices.all, [{ ...seed }]);

  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  const ratingOf = () =>
    queryClient.getQueryData<Practice[]>(queryKeys.practices.all)?.[0]?.rating ?? null;

  // renderHook is async in @testing-library/react-native v14.
  const { result } = await renderHook(() => useMutatePractice(seed.id), { wrapper });
  // Guard: ensure the hook has committed before the test touches result.current.
  await waitFor(() => expect(result.current).not.toBeNull());
  return { result, ratingOf };
}

afterEach(() => {
  mockedSetRating.mockReset();
  queryClient?.clear();
});

describe('useMutatePractice — rating (optimistic)', () => {
  it('updates the cache immediately, before the server responds', async () => {
    const pending = deferred<Practice>();
    mockedSetRating.mockReturnValue(pending.promise);

    const { result, ratingOf } = await setup();

    await act(async () => {
      result.current.rate.mutate(4);
    });

    // Optimistic write lands while the request is still in flight.
    await waitFor(() => expect(ratingOf()).toBe(4));

    // Now let the server confirm and ensure the value sticks.
    await act(async () => {
      pending.resolve({ ...basePractice, rating: 4 });
    });
    await waitFor(() => expect(result.current.rate.isSuccess).toBe(true));
    expect(ratingOf()).toBe(4);
  });

  it('rolls back to the previous rating when the server rejects', async () => {
    mockedSetRating.mockRejectedValueOnce(new Error('network down'));

    const { result, ratingOf } = await setup({ ...basePractice, rating: 2 });

    await act(async () => {
      result.current.rate.mutate(5);
    });

    await waitFor(() => expect(result.current.rate.isError).toBe(true));
    // Reverted to the snapshot captured in onMutate, not left at the optimistic 5.
    expect(ratingOf()).toBe(2);
  });
});
