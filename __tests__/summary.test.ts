import { computeSummary } from '@/utils/summary';
import type { Practice } from '@/types/practice';

/**
 * Unit tests for the derived-state function that powers the Summary tab.
 * This is the highest-value thing to test in isolation: it's pure, it has real
 * edge cases (no completions, completed-but-unrated), and a regression here
 * silently shows the user wrong numbers.
 */

function makePractice(overrides: Partial<Practice> = {}): Practice {
  return {
    id: Math.random().toString(36).slice(2),
    title: 'Box Breathing',
    description: 'Settle the nervous system.',
    duration_minutes: 5,
    category: 'breath',
    completed_today: false,
    rating: null,
    ...overrides,
  };
}

describe('computeSummary', () => {
  it('returns a zeroed summary for an empty dataset', () => {
    expect(computeSummary([])).toEqual({
      total: 0,
      completedCount: 0,
      averageRating: null,
      unratedCompleted: 0,
      completionRate: 0,
      totalMinutes: 0,
      byCategory: { movement: 0, breath: 0, reflection: 0, rest: 0 },
      topCategory: null,
    });
  });

  it('counts only practices completed today', () => {
    const data = [
      makePractice({ completed_today: true, rating: 4 }),
      makePractice({ completed_today: false, rating: 5 }),
      makePractice({ completed_today: true, rating: 2 }),
    ];
    const s = computeSummary(data);
    expect(s.completedCount).toBe(2);
    expect(s.total).toBe(3);
  });

  it('averages ratings only across completed practices, ignoring unrated ones', () => {
    const data = [
      makePractice({ completed_today: true, rating: 4 }),
      makePractice({ completed_today: true, rating: 2 }),
      makePractice({ completed_today: true, rating: null }), // completed but unrated
      makePractice({ completed_today: false, rating: 5 }), // rated but not completed
    ];
    const s = computeSummary(data);
    // average of 4 and 2 — the unrated completion and the incomplete one excluded
    expect(s.averageRating).toBe(3);
    expect(s.unratedCompleted).toBe(1);
  });

  it('reports a null average when nothing completed has been rated', () => {
    const data = [makePractice({ completed_today: true, rating: null })];
    expect(computeSummary(data).averageRating).toBeNull();
  });

  it('rounds the average to one decimal place', () => {
    const data = [
      makePractice({ completed_today: true, rating: 5 }),
      makePractice({ completed_today: true, rating: 4 }),
      makePractice({ completed_today: true, rating: 4 }),
    ]; // 13 / 3 = 4.333…
    expect(computeSummary(data).averageRating).toBe(4.3);
  });

  it('computes completion rate as a 0–1 fraction', () => {
    const data = [
      makePractice({ completed_today: true }),
      makePractice({ completed_today: false }),
      makePractice({ completed_today: false }),
      makePractice({ completed_today: false }),
    ];
    expect(computeSummary(data).completionRate).toBe(0.25);
  });

  it('sums minutes only for practices completed today', () => {
    const data = [
      makePractice({ completed_today: true, duration_minutes: 12 }),
      makePractice({ completed_today: true, duration_minutes: 8 }),
      makePractice({ completed_today: false, duration_minutes: 20 }), // excluded
    ];
    expect(computeSummary(data).totalMinutes).toBe(20);
  });

  it('tallies completions per category and picks the top one', () => {
    const data = [
      makePractice({ completed_today: true, category: 'movement' }),
      makePractice({ completed_today: true, category: 'movement' }),
      makePractice({ completed_today: true, category: 'rest' }),
      makePractice({ completed_today: false, category: 'breath' }), // excluded
    ];
    const s = computeSummary(data);
    expect(s.byCategory).toEqual({ movement: 2, breath: 0, reflection: 0, rest: 1 });
    expect(s.topCategory).toBe('movement');
  });

  it('has no top category when nothing is completed', () => {
    const data = [makePractice({ completed_today: false, category: 'movement' })];
    expect(computeSummary(data).topCategory).toBeNull();
  });
});
