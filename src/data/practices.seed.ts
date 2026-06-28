import type { Category, Practice } from '@/types/practice';

/**
 * Seed content. We author a handful of believable practices per category and
 * then fan them out to 120 rows so the list comfortably exceeds the "100+
 * items" performance bar. IDs are stable and deterministic so navigation by
 * id is reproducible across reloads.
 */

type Template = { title: string; description: string; duration: number };

const templates: Record<Category, Template[]> = {
  movement: [
    { title: 'Sun Salutations', description: 'Five rounds of Surya Namaskar to wake the spine and warm the whole body.', duration: 12 },
    { title: 'Mobility Flow', description: 'Slow joint circles through ankles, hips and shoulders to undo a night of stillness.', duration: 8 },
    { title: 'Walk Without a Phone', description: 'A deliberate walk with no audio and no screen — just pace and breath.', duration: 20 },
    { title: 'Spinal Waves', description: 'Cat–cow and gentle twists to find length before the day compresses you.', duration: 6 },
  ],
  breath: [
    { title: 'Box Breathing', description: 'Inhale, hold, exhale, hold — four counts each — to settle the nervous system.', duration: 5 },
    { title: 'Coherent Breathing', description: 'Six breaths per minute for steadier heart-rate variability.', duration: 10 },
    { title: 'Extended Exhale', description: 'Make the out-breath twice the in-breath to down-shift before sleep.', duration: 7 },
    { title: 'Three-Part Breath', description: 'Belly, ribs, chest — filling and emptying in sequence.', duration: 6 },
  ],
  reflection: [
    { title: 'Morning Pages', description: 'Three longhand pages, unedited, to clear mental cache before input arrives.', duration: 15 },
    { title: 'One Honest Question', description: 'Sit with a single question and write whatever surfaces, without judging it.', duration: 10 },
    { title: 'Gratitude, Specific', description: 'Name three concrete things from yesterday — no abstractions allowed.', duration: 5 },
    { title: 'Evening Review', description: 'Replay the day once, kindly, and note one thing to carry forward.', duration: 8 },
  ],
  rest: [
    { title: 'Yoga Nidra', description: 'A guided body-scan that rests the system as deeply as a short nap.', duration: 20 },
    { title: 'Legs Up the Wall', description: 'A restorative inversion to quiet a busy head and tired legs.', duration: 12 },
    { title: 'Non-Sleep Deep Rest', description: 'Ten minutes of stillness with a long, slow exhale and no agenda.', duration: 10 },
    { title: 'Eyes Closed, Nothing', description: 'Permission to do absolutely nothing and let attention soften.', duration: 5 },
  ],
};

const categories: Category[] = ['movement', 'breath', 'reflection', 'rest'];

function buildSeed(target = 120): Practice[] {
  const out: Practice[] = [];
  let i = 0;
  while (out.length < target) {
    const category = categories[i % categories.length]!;
    const pool = templates[category];
    const t = pool[Math.floor(i / categories.length) % pool.length]!;
    const round = Math.floor(out.length / (categories.length * pool.length)) + 1;
    out.push({
      id: `practice-${String(out.length + 1).padStart(3, '0')}`,
      title: round > 1 ? `${t.title} · ${round}` : t.title,
      description: t.description,
      duration_minutes: t.duration,
      category,
      completed_today: false,
      rating: null,
    });
    i += 1;
  }
  return out;
}

/** Frozen blueprint. The mock server clones this so a reload restores it. */
export const seedPractices: readonly Practice[] = Object.freeze(buildSeed());
