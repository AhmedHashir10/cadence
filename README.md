# Cadence

A small **daily-practices** app — a slice of a habit-tracking product. Browse a
list of contemplative practices (movement, breath, reflection, rest), open one,
mark it complete, rate it 1–5 stars, filter by status or category, and watch
today's totals update live on a separate tab.

Built with **Expo (managed) · Expo Router · TypeScript (strict) · TanStack Query
· FlashList**, on a small in-house **design system** (tokens + a `Typography`
component + responsive helpers) so the UI stays consistent and scales cleanly.

| Practices (List)                                 | Detail                                              | Summary                                      |
| ------------------------------------------------ | --------------------------------------------------- | -------------------------------------------- |
| ![Practices list](./assets/screenshots/list.png) | ![Practice detail](./assets/screenshots/detail.png) | ![Summary](./assets/screenshots/summary.png) |

<sub>iPhone 17 Pro · iOS 26 · Expo Go</sub>

---

## Setup

```bash
npm install            # versions are pinned to Expo SDK 56
npx expo start         # then press i (iOS) / a (Android), or scan in Expo Go
```

Other scripts:

```bash
npm test               # jest (14 tests)
npm run typecheck      # tsc --noEmit, strict
```

> Runs on phone **and** tablet — the layout is responsive (1 / 2 columns) and the
> chrome scales by device class.

---

## Time spent

**~3.5 hours** Rough split:

| Block                              | Time | What                                                                                                                                                                                                                                                                          |
| ---------------------------------- | ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Architecture & prompt design       | 30m  | Turned the brief into a build plan with ChatGPT, then **rewrote** the plan — added the `Typography` component, design-token "variables", and decided the screen content myself (Summary: minutes + top category + category breakdown; List: status **and** category filters). |
| Design references                  | 30m  | Fed the system design to Lovable to generate reference screens, used them to lock palette / layout direction.                                                                                                                                                                 |
| Scaffold + mock API + Query        | 15m  | File-based routing, in-memory mock service, the shared cache.                                                                                                                                                                                                                 |
| List + Detail + Summary            | 15m  | FlashList, optimistic rating, derived Summary.                                                                                                                                                                                                                                |
| Design system + responsiveness     | 30m  | Tokens, fonts, `Typography`, `WP/HP/scale` helpers, phone↔tablet polish.                                                                                                                                                                                                      |
| Tests + perfomanice monitor + docs | 90m  | Three suites, README, AI_USAGE.                                                                                                                                                                                                                                               |

The full prompt history, what AI got wrong, and which parts are hand-written are
in **[AI_USAGE.md](./AI_USAGE.md)**.

---

## Architecture at a glance

```
app/                              # Expo Router (file-based)
  _layout.tsx                     # Providers + font loading (Fraunces × Hanken Grotesk)
  (tabs)/_layout.tsx              # Bottom tabs: Practices · Summary (responsive chrome)
  (tabs)/(practices)/_layout.tsx  # Native stack INSIDE the Practices tab
  (tabs)/(practices)/index.tsx    # List + filters
  (tabs)/(practices)/[id].tsx     # Detail (category hero, rate, complete)
  (tabs)/summary.tsx              # Summary (derived metrics + category breakdown)
src/
  api/        practices.ts (mock network), queryKeys.ts, queryClient.ts
  data/       practices.seed.ts (120 generated items)
  hooks/      usePractices · usePractice · useMutatePractice · useSummary
              useColumns · useReducedMotion
  components/ Typography · Button · Card · PracticeCard · CategoryBadge
              StarRating · FilterBar · StatePlaceholder
  utils/      summary.ts (pure derived-state)
  theme/      tokens.ts (the "variables") · responsive.ts (WP/HP/scale)
  types/      practice.ts (the API boundary)
```

The boundary rule throughout: **hooks own data + side-effects; components own
layout; `theme/` owns every visual constant.** No screen calls
`useQuery`/`useMutation` directly or hard-codes a color, font or spacing value.

---

## State management — and why

**TanStack Query (React Query), with one shared cache key as the source of truth.**

The hardest requirement is _state that lives across tab boundaries_: mark
complete on Detail (inside the Practices stack) → it must show on the List and on
the Summary tab.

| Option               | Verdict                                                                                                                                                                                            |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Context + useReducer | Works, but I'd be hand-rolling loading/error/refetch/optimistic/rollback — the exact things React Query already does correctly.                                                                    |
| Redux (Toolkit)      | This app has essentially no _client_ state — it's a cache of server data with two mutations. Over-plumbing for the size.                                                                           |
| **React Query ✅**   | The server cache **is** the shared state. One key (`['practices']`) is read by the list, the detail (via `select`) and the summary. A mutation updates that one array and every screen re-derives. |

The insight that makes cross-tab sync "free": **the detail screen does not own
its own cache entry.** `usePractice(id)` subscribes to the same `['practices']`
query and `select`s its row, so Detail, List and Summary are three views of one
array — there is no second copy to keep in sync. (`src/hooks/usePractice.ts`)

**Optimistic vs standard — a deliberate split:**

- **Rating → optimistic.** Direct manipulation: tapping the 4th star must paint
  four stars on the next frame. `onMutate` writes the cache, `onError` rolls back
  to the snapshot, `onSettled` reconciles. (`useMutatePractice.ts`)
- **Mark complete → standard.** A meaningful state flip with an honest pending
  spinner; a ~650ms settle is fine. Keeping it non-optimistic shows _both_
  patterns and the judgement of when each applies.

**How state is stored, and when it clears** (my decision — the brief left it open):

All state lives **in memory, for the session**:

- the **React Query cache** (the `['practices']` array) is the UI's source of truth;
- the mock "server" keeps the authoritative copy in a **module-level array** in
  `src/api/practices.ts`. Mutations update both.

There is **no disk persistence**. So completions/ratings survive everything _within_
a session — tab switches, navigating List ↔ Detail, pull-to-refresh — because all of
those read the same cache. They are **cleared on a full app restart / cold start**,
when the cache and the mock DB are re-seeded from scratch. That's intentional: the
brief allows session-only state, and persisting it is a deliberate, separable next
step (`@tanstack/query-persist-client` + AsyncStorage — see _What I'd add next_),
not something to bake into the core data model now.

---

## Design system — why it exists

System design is what keeps a product alive as it grows, so I front-loaded it.
Three decisions, each made to be changed in **one place**:

- **`theme/tokens.ts` — the "variables".** Every color, font family, type-scale
  step, spacing and radius lives here (the RN equivalent of a `:root { --… }`
  block). Re-theme the whole app from one file; the light "paper" look is one
  palette swap away from anything else.
- **`components/Typography.tsx` — one text primitive.** Screens write
  `<Typography variant="display" tone="muted">`, never a raw `<Text>` with
  hand-spread styles. Change the scale once and every label moves with it — the
  font pairing (Fraunces × Hanken Grotesk) is wired through here.
- **`theme/responsive.ts` — sizing helpers.** `WP/HP` (percent of screen),
  `scale/ms/rf` (reference-device scaling for type and fixed sizes), and
  `byDevice({ phone, tablet })` / `isTablet` breakpoints. Every token size flows
  through these, so one app reads well from a small phone to an iPad.

These three are _why_ the app could grow to dozens of screens without the styling
drifting — consistency and scalability are decided at the token layer, not patched
screen by screen.

---

## Screens

- **Practices (List)** — FlashList over 120 items, pull-to-refresh, loading/error/
  empty states. A header with the day's brand mark, plus a **filter bar**: status
  (All / To do / Done / Rated / Unrated) **and** the four categories, each chip
  showing a live count. 1 column on phones, 2 on tablets.
- **Detail** — a category-tinted hero (icon, category, title, duration), the
  description, a 1–5 star rating ("saved for today"), and Mark complete. Custom
  header so the back control gets proper top spacing on every device.
- **Summary** — four derived metrics (Completed, Avg rating, **Minutes invested**,
  **Top category**) and a **by-category breakdown** with per-category bars. Every
  number comes from `computeSummary` over the shared cache, so switching tabs after
  completing something updates instantly.

---

## Performance & responsiveness

- **Virtualization:** FlashList for the 120-item list. Rows are a memoised
  `PracticeCard` with a **custom `memo` comparator** (`prev.practice === next.practice`).
- **Referential stability:** the List passes **one** `onPress(id)` callback to every
  row. Combined with immutable cache updates (only the mutated row gets a new
  reference), a single mutation re-renders **exactly one card**, not the whole list.
- **No leaks:** responsive columns use `useWindowDimensions` (auto-unsubscribes);
  reduced-motion uses an `AccessibilityInfo` listener cleaned up on unmount; the
  QueryClient is created once via a ref so Fast Refresh can't spawn duplicates.
- **Responsive:** `useColumns` switches 1↔2 columns and keys the list so an
  orientation flip remounts cleanly; the Detail caps line length on wide screens;
  the tab bar and type scale grow by device class.

---

## Testing strategy

Three suites, **14 tests**, covering three layers cheaply:

1. **`summary.test.ts` (pure logic)** — the highest-value unit. `computeSummary`
   has real edge cases (no completions, completed-but-unrated, rounding, minutes,
   per-category tally, top-category tie-break) and a regression silently shows
   wrong numbers.
2. **`Button.test.tsx` (component + interaction)** — renders its label, fires
   `onPress`, and does **not** fire while `loading`/`disabled` (no double-submit).
3. **`useMutatePractice.test.tsx` (hook integration)** — asserts the rating cache
   updates **before** the server responds (optimism) and **rolls back** on failure.

Skipped (and why): snapshot tests (brittle), navigation wiring (it's declarative
Expo Router config — testing it tests the framework).

---

## What I'd add next

- **Persistence** — `@tanstack/query-persist-client` + AsyncStorage so today's
  progress survives a cold start (the cache is already the single source of truth).
- **Real network seam** — swap `src/api/practices.ts` for a `fetch` client (the
  signatures already match) and add MSW so tests exercise the wire.
- **Multi-select filters** — combine a status lens with a category lens (today it's
  single-select).
- **Search** + **sort** (by duration, rating) on the List.
- **Screen-level integration test** — render List → complete → assert it reflects on
  Summary, proving cross-tab sync end-to-end.
- **Streaks / history** — the daily-goal and per-category data is already derived;
  a 7-day trend is a natural next metric on Summary.
- **Failure UX** — flip `FAILURE_RATE` in the mock and wire a toast to the existing
  error states to exercise rollback visibly.
- **Dark mode** — the token layer makes this a single palette addition.

---

## Notes for the reviewer

- Expo bonus is in: **Expo Router** for navigation and **expo-haptics** on rate /
  complete.
- Flip `FAILURE_RATE` in `src/api/practices.ts` to e.g. `0.3` to watch error states
  and the optimistic rollback in the running app.
- `src/theme/tokens.ts` + `src/theme/responsive.ts` are the single design source —
  every color, font and spacing value reads from them.
- **[AI_USAGE.md](./AI_USAGE.md)** documents how AI was used throughout the project, including the tools and prompts that assisted the development process.
