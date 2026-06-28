# AI Usage

## 1. Tools & how I used them

| Tool | Role | What it actually did |
| --- | --- | --- |
| **ChatGPT** | Architecture & system design | Turned the brief (the doc from the email) into a first build-plan prompt, and acted as a sounding board to *broaden* the options I considered — I wanted to see everything that could belong in this app before deciding what actually would. |
| **Lovable** | Design reference | I fed it the system design and let it generate reference screens (Summary, Detail). I used those purely as a visual reference to lock palette and layout — not as code. |
| **Claude (Claude Code, in-IDE)** | Scaffolding & implementation | Wrote the repetitive code from my plan: token file, seed generator, the mechanical parts of the screens, components, tests, and the cross-device fixes once I'd diagnosed them. |
| **Hand-written / human-decided** | All the calls | Every architecture and product decision: the state model, the design-system shape, what each screen contains, the hook boundaries. AI wrote lines; I made the decisions. |

I treat AI like a fast junior pair: excellent for first drafts and recall, **not** trusted on architecture or anything version-sensitive until I've verified it.

---

## 2. Three prompts that produced something I kept

### Prompt 1 — the architecture / build plan

I generated a first draft with ChatGPT from the brief, then **rewrote it** before handing it to Claude. The parts I added are the parts that matter for scale — a `Typography` component, design-token "variables", and concrete decisions about *what each screen shows* (the brief left these open). I also corrected the draft where it didn't match what I actually wanted to build (flat `src/` over feature folders for an app this size; no React Hook Form; a real font pairing instead of the system face). The final prompt:

```
You are a Senior React Native Engineer building a production-quality take-home.
Optimise for architecture, maintainability, performance and review readability —
not just "it works". Work feature by feature; explain each decision.

STACK: Expo (managed) · Expo Router · TypeScript (strict) · TanStack Query ·
FlashList · Jest + React Native Testing Library.

APP: "Daily Practices". Tabs = Practices (Stack: List → Detail) · Summary.
Navigation must demonstrate shared state across tab boundaries.

API: no backend. A fake service layer (services/api) with 500–700ms latency and
a Practice type { id, title, description, duration_minutes, category, completed_today,
rating }. ~120 generated practices. Never import JSON straight into screens.

STATE: TanStack Query as the single source of truth. One cache key for the list;
the Detail SELECTS its row out of that list query (no second cache entry to keep in
sync). Rating = optimistic with rollback; mark-complete = standard (awaits server).
No Redux.

STATE STORAGE & LIFECYCLE (my call — the brief left it open): state is IN-MEMORY and
SESSION-ONLY. It lives in the React Query cache + a module-level mock DB in
src/api/practices.ts; mutations update both. It survives tab switches, List↔Detail
navigation and pull-to-refresh (all read the same cache), and is CLEARED on a cold
start when both are re-seeded. No disk persistence — AsyncStorage persistence is a
deliberate, separable next step, not the default.

HOOKS own data + side-effects; SCREENS stay thin; components own layout.
usePractices · usePractice(id) · useMutatePractice · useSummary.

--- MY ADDITIONS (the architecture decisions I care most about) ---

DESIGN SYSTEM — decide these first; they're what makes the app scalable:
• A Typography component. Screens use <Typography variant="..."> — never a raw
  <Text> with inline styles. Change the scale in ONE place and the whole app
  follows. Consistency + readability for free as the app grows.
• Design-token "variables" (theme/tokens.ts): every colour, font, spacing, radius
  lives in one file (like CSS :root variables) so the app re-themes from one place.
• Responsive helpers (theme/responsive.ts): WP/HP + reference-scaling so one build
  reads well on phone AND tablet.
• Architecture is a flat src/ (api, components, hooks, theme, utils, types) — not
  feature folders; this app is one feature. No React Hook Form (no forms).

SCREEN CONTENT (I'm specifying these; the brief didn't):
• Summary: Completed, Avg rating, Minutes invested, Top category, AND a per-category
  breakdown (bars). All derived from the cache, no duplicated state.
• List: status filters (All / To do / Done / Rated / Unrated) AND category filters,
  each chip with a live count. 1 column on phone, 2 on tablet.
• Detail: a category-tinted "hero" (icon, category, title, duration), then rate +
  mark complete.

TESTS: computeSummary (pure), Button (interaction), useMutatePractice (optimistic
+ rollback). Keep screens thin; no hardcoded spacing/colours anywhere.
```

**What came back / why I kept it:** Claude produced the scaffold, the token file, the seed generator and the screen skeletons cleanly from this. I kept ~80% of the mechanical output and spent my time on the seams. The `Typography` + tokens decision paid off immediately — every later restyle (twilight → warm "paper", swapping Instrument Serif → Fraunces) was a **one-file** change instead of a hunt-and-replace.

### Prompt 2 — fix the broken/deprecated setup *and* the lazy approach

The first scaffold ran into install + runtime errors **and** had taken shortcuts (it barely used TanStack Query, re-rendered the whole list on every mutation, and `usePractice` refetched per id). I pasted the errors verbatim and named the deeper problems:

```
Here are the errors exactly as they appear — fix the root cause, don't paper over them:

  WARN  Route "./_layout.tsx" is missing the required default export.
  ERROR Incompatible React versions: react 19.2.7 vs react-native-renderer 19.2.3
  ERROR TypeError: Cannot read property 'ErrorBoundary' of undefined
        at app/_layout.tsx → import { GestureHandlerRootView } ...
  WARN  2 packages may need updating. Run npx expo install --check.

These are dependency/version problems — align react / react-dom / the jest preset
to the versions Expo SDK 56 + RN 0.85 actually expect (react & react-native-renderer
MUST match exactly), not the latest npm tags.

Also fix the approach, not just the errors:
• Actually use TanStack Query as the source of truth — no local useState mirrors.
• usePractice(id) must SELECT from the single list query, not fetch per id.
• The list must NOT re-render every row on one mutation: memoise PracticeCard with a
  custom comparator, pass ONE stable onPress callback, update the cache immutably so
  only the touched row gets a new reference.
• No memory leaks: stable keys, cleaned-up listeners, QueryClient created once.
Explain each fix.
```

**What came back / why I kept it:** this is where AI was most useful *after* I'd pointed it at the real cause. It aligned the versions correctly (matching `react`/`react-native-renderer`), rewrote `usePractice` to `select` from the list cache, and added the memoisation contract (custom `memo` comparator + one stable callback + immutable cache writes) so a single mutation re-renders exactly one card. I kept all of it because I could verify each change against the running app and the profiler.

### Prompt 3 — match the UI across phone, tablet and Android

The app looked right on the phone it was built on and broke everywhere else. I drove the fixes device by device with concrete symptoms:

```
The UI only looks right on the phone it was built on. Make it consistent across
iPhone, iPad and Android, and TEST on each — I'll give exact symptoms:

• iPad: detail content is capped at 640pt and centred, leaving huge empty margins —
  widen it. Tab bar icons + labels are phone-sized and the label clips; size the bar
  and add lineHeight so the custom font has room.
• Phone: the bottom tab bar reserves the whole home-indicator inset and looks too
  tall — trim it (but keep labels clear of the indicator). Earlier a `height: undefined`
  in tabBarStyle made the whole bar vanish — never pass undefined to it.
• Detail back control sits flush to the top with no margin; give it real top spacing
  (more on tablet).
• Navigation: tapping the Practices tab must return to the LIST, not the last-opened
  practice; and "back" from a deep-linked detail must still work.

Then spend real time testing: responsive on phone + tablet, and confirm the 120-item
FlashList doesn't leak memory while scrolling/mutating (stable callbacks, memoised rows,
listeners cleaned up).
```

**What came back / why I kept it:** Claude implemented `byDevice`/`isTablet` breakpoints, the `WP/HP/scale` helpers, the tab-bar sizing, the custom detail header with device-aware top margin, and the `initialRouteName: 'index'` + tab-press reset so navigation always lands on the list. Crucially it also caught the `height: undefined` bug it had introduced — a good reminder to make the agent re-derive, not just patch.

---

## 3. Two cases where AI got it wrong

### Case 1 — packages & approach

Two failures in one area:

- **Versions.** It pinned `react@19.2.7`, `react-dom@19.2.7` and `@react-native/jest-preset@0.86` against `react-native@0.85.3`. That produced an `ERESOLVE` install failure *and*, once forced, a runtime crash: **"Incompatible React versions: react 19.2.7 vs react-native-renderer 19.2.3"**. The renderer is bundled with `react-native`, so `react` must match it **exactly** — chasing the latest npm tag is precisely the wrong instinct. Fix: pin `react`/`react-dom`/`react-test-renderer` to `19.2.3` and the jest preset to `0.85.x`.
- **Approach.** The first scaffold technically rendered but barely used the architecture: local `useState` mirrors instead of the cache, `usePractice` refetching per id, and the list re-rendering every row on a single rating tap. That's the kind of thing that *passes a demo* and fails a senior review — I had to redirect it (Prompt 2) to actually lean on TanStack Query and add the memoisation contract.

**Lesson:** for anything version-sensitive, AI's training lags the ecosystem — verify against the *installed* package, not the suggestion. And "it runs" is not "it's right".

### Case 2 — responsiveness

Everything was built phone-first and silently assumed one screen size: fixed `maxWidth`, phone-sized tab chrome, a back button pinned to the top, and a navigator that remembered the last detail across tab switches. On iPad the detail looked indented, the tab labels clipped, and at one point — from a "helpful" `height: undefined` it added to the tab bar — the **entire bottom tab bar disappeared on the phone**. None of this surfaces until you actually run it on a second device. I had to guide it symptom-by-symptom (Prompt 3) and screenshot each device to confirm.

**Lesson:** AI optimises for the context it can see (one simulator). Cross-device correctness is something you have to *make it test*, not assume.

---

## 4. System architecture — why I chose it, and why I decided it myself

I leaned on ChatGPT to **broaden** my options and pressure-test my thinking, but I made every call myself — because in my experience the architecture is the single most important thing keeping a project alive. Get a few decisions right *at the start* and the app stays easy to scale; get them wrong and every new screen fights the last one. The four I front-loaded:

1. **State — one cache key as the source of truth.** React Query, with the Detail screen `select`ing its row out of the single `['practices']` list query rather than owning a second cache entry. So List, Detail and Summary are three views of **one** array — a mutation updates that array and every screen re-derives, which makes the brief's cross-tab sync correct *by construction* instead of by manual mirroring. (The templated approach — a per-id query mirrored back with `setQueryData` — creates two sources of truth and the "detail says 4 stars, list says 3" class of bug.) Redux would be over-plumbing: this app has essentially no client state, just a server cache with two mutations. I also decided the **storage lifecycle**: state is in-memory and **session-only** — the cache + the module-level mock DB are re-seeded on a cold start, so completions/ratings persist across tabs and navigation but clear on restart. Persistence (AsyncStorage) is a deliberate later step, not the default — keeping the core model simple until persistence is actually required.

2. **Typography as a component.** Screens never touch a raw `<Text>`; they write `<Typography variant="display" tone="muted">`. Change the scale once → the whole app moves. This is what kept the design consistent and made later restyles one-file changes.

3. **Design tokens as "variables".** Every colour, font, spacing and radius lives in `theme/tokens.ts` (the RN equivalent of CSS `:root` variables). One file re-themes the app; dark mode would be a single palette addition.

4. **Hook boundaries.** "Hooks own data + side-effects; components own layout; theme owns every visual constant." No screen calls `useQuery`/`useMutation` directly or hard-codes a value. That seam is what lets the screens stay thin and the data layer swap (mock → real `fetch`) without touching UI.

These aren't visible in a demo, but they're the difference between an app you can grow and one you have to rewrite. Typography, variables, component reuse and the state model — decided correctly first — are exactly what make the next twenty screens cheap.
