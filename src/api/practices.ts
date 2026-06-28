import type { CompletePayload, Practice, RatePayload } from '@/types/practice';
import { seedPractices } from '@/data/practices.seed';

/**
 * Mock network layer.
 *
 * Why a module like this instead of inlining fetch in the hooks: the rest of
 * the app should not know or care that there is no real backend. These four
 * functions have the exact signatures a thin REST client would have
 * (`Promise<Practice[]>`, `Promise<Practice>`), so swapping this file for one
 * that calls `fetch('/practices')` later is a one-file change and the hooks,
 * cache and screens stay untouched.
 *
 * The mock keeps server-authoritative state in a module-level array. Mutations
 * actually persist there for the session, which is what makes the optimistic
 * updates meaningful: the UI updates instantly, and on settle we reconcile
 * against the value the "server" returns.
 */

// Deep clone so the frozen seed is never mutated and a Fast-Refresh keeps state.
let db: Practice[] = seedPractices.map((p) => ({ ...p }));

const LATENCY_MS = 650; // perceptible enough to make loading/optimistic states real
const FAILURE_RATE = 0.0; // bump to e.g. 0.3 to exercise error + rollback paths

function delay(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

async function maybeFail(action: string) {
  if (Math.random() < FAILURE_RATE) {
    throw new Error(`Network request failed while trying to ${action}.`);
  }
}

function findOrThrow(id: string): Practice {
  const found = db.find((p) => p.id === id);
  if (!found) throw new Error(`Practice ${id} not found.`);
  return found;
}

export async function fetchPractices(): Promise<Practice[]> {
  await delay(LATENCY_MS);
  await maybeFail('load practices');
  // Return copies so callers can never mutate server state by reference.
  return db.map((p) => ({ ...p }));
}

export async function fetchPractice(id: string): Promise<Practice> {
  await delay(LATENCY_MS / 2);
  await maybeFail('load this practice');
  return { ...findOrThrow(id) };
}

export async function setCompleted({ id, completed }: CompletePayload): Promise<Practice> {
  await delay(LATENCY_MS);
  await maybeFail('save your progress');
  const target = findOrThrow(id);
  target.completed_today = completed;
  return { ...target };
}

export async function setRating({ id, rating }: RatePayload): Promise<Practice> {
  await delay(LATENCY_MS);
  await maybeFail('save your rating');
  const target = findOrThrow(id);
  target.rating = rating;
  return { ...target };
}

/** Test-only seam: reset the in-memory DB between specs. */
export function __resetDb() {
  db = seedPractices.map((p) => ({ ...p }));
}
