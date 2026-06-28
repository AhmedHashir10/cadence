import { CATEGORIES, type Category, type Practice } from "@/types/practice";

/**
 * A gentle daily target. The Cadence meter fills toward this — completing the
 * whole 120-item library in a day isn't the point; building a small, repeatable
 * rhythm is. Used for the tempo visual and its copy, not for `computeSummary`.
 */
export const DAILY_GOAL = 5;

/** Progress toward the daily goal, clamped to 0–1, for the Cadence meter. */
export function cadenceRatio(completedCount: number, goal = DAILY_GOAL): number {
  if (goal <= 0) return 0;
  return Math.max(0, Math.min(1, completedCount / goal));
}

export type Summary = {
  total: number;
  completedCount: number;
  /** Average rating across *completed* practices that have a rating, or null. */
  averageRating: number | null;
  /** How many completed practices the user has not rated yet. */
  unratedCompleted: number;
  completionRate: number; // 0–1
  /** Minutes invested in everything completed today. */
  totalMinutes: number;
  /** How many practices were completed today, per category. */
  byCategory: Record<Category, number>;
  /** The category with the most completions today, or null when nothing's done. */
  topCategory: Category | null;
};

/** A zeroed per-category tally — also the empty-state value for `byCategory`. */
function emptyByCategory(): Record<Category, number> {
  return CATEGORIES.reduce(
    (acc, c) => ((acc[c] = 0), acc),
    {} as Record<Category, number>,
  );
}

/**
 * Pure derived-state function. Lives outside React so it is trivially unit
 * testable and has no hidden dependency on the cache or the component tree.
 * The Summary screen and any future widget compute from the same source of
 * truth by calling this.
 *
 * Decision: the average is taken over completed practices *that have a rating*.
 * Counting unrated completions as zero would punish the user for finishing
 * something before rating it, which is the wrong incentive for a habit app.
 */
export function computeSummary(practices: Practice[]): Summary {
  const total = practices.length;
  const completed = practices.filter((p) => p.completed_today);
  const rated = completed.filter(
    (p): p is Practice & { rating: number } => p.rating != null,
  );

  const averageRating =
    rated.length === 0
      ? null
      : Math.round(
          (rated.reduce((sum, p) => sum + p.rating, 0) / rated.length) * 10,
        ) / 10;

  const totalMinutes = completed.reduce(
    (sum, p) => sum + p.duration_minutes,
    0,
  );

  const byCategory = emptyByCategory();
  for (const p of completed) byCategory[p.category] += 1;

  // Most-completed category today. CATEGORIES order is the deterministic
  // tie-break, so the result is stable for equal counts.
  let topCategory: Category | null = null;
  for (const c of CATEGORIES) {
    if (
      byCategory[c] > 0 &&
      (topCategory === null || byCategory[c] > byCategory[topCategory])
    ) {
      topCategory = c;
    }
  }

  return {
    total,
    completedCount: completed.length,
    averageRating,
    unratedCompleted: completed.length - rated.length,
    completionRate: total === 0 ? 0 : completed.length / total,
    totalMinutes,
    byCategory,
    topCategory,
  };
}
