/**
 * Types that cross the API boundary. These mirror the wire shape exactly
 * (snake_case, `rating` nullable) so there is no ambiguity about what the
 * "server" returns. Everything else in the app is derived from these.
 */

export type Category = 'movement' | 'breath' | 'reflection' | 'rest';

export const CATEGORIES: readonly Category[] = [
  'movement',
  'breath',
  'reflection',
  'rest',
] as const;

/** A 1–5 star rating, or null when the practice has not been rated yet. */
export type Rating = 1 | 2 | 3 | 4 | 5 | null;

export type Practice = {
  id: string;
  title: string;
  description: string;
  duration_minutes: number;
  category: Category;
  completed_today: boolean;
  rating: Rating;
};

/** Mutation payloads — kept explicit so the network layer is self-documenting. */
export type CompletePayload = { id: string; completed: boolean };
export type RatePayload = { id: string; rating: Exclude<Rating, null> };
