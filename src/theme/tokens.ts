/**
 * Design tokens — the single source of truth for color, typography, spacing,
 * radius and elevation. Components never hard-code a hex value, a font name or a
 * magic number; they read from here. Change the look of the whole app from this
 * one file.
 *
 * Sizing flows through the responsive helpers (`rf`, `ms`) so every value scales
 * gently from a small phone to a tablet. See `./responsive`.
 *
 * Theme: "Paper" — a warm, calm daylight surface for daily practice. Soft cream
 * ground, near-black warm ink, a terracotta brand signal, and category hues that
 * stay scannable without shouting.
 */

import type { Category } from '@/types/practice';
import { ms, rf } from './responsive';

/* ── Color ──────────────────────────────────────────────────────────────── */

export const palette = {
  // Warm "paper" grounds — calmer than pure white, easy on the eye for a
  // wellness context people open first thing in the morning.
  paper: '#F4F1EA',
  surface: '#FCFBF7',
  surfaceRaised: '#EFEBE1', // pressed / inset state

  // Warm near-black ink and its quiet steps down.
  ink: '#211C18',
  inkMuted: '#857C72',
  inkFaint: '#A89F93',

  hairline: '#E7E2D8',
  hairlineStrong: '#D8D2C6',

  // The brand signal — a warm terracotta. Reserved for the live action: the
  // primary CTA, the active tab, the tempo fill. Used nowhere decorative.
  accent: '#A2543A',
  accentSoft: 'rgba(162,84,58,0.12)',
  onAccent: '#FFFFFF',

  // The deeper brown used for the brand avatar / mark.
  brand: '#6E5544',

  // Star rating — a single warm gold, used nowhere else so it reads as "value".
  gold: '#E0A526',

  // Feedback.
  success: '#2F8F6F',
  successSoft: 'rgba(47,143,111,0.14)',
  danger: '#C0492F',
} as const;

/**
 * Category colors are load-bearing, not decorative: the list is scannable by
 * hue, so the same mapping drives the card spine, the badge and the detail
 * header. One mapping, used everywhere.
 */
export const categoryColor: Record<Category, string> = {
  movement: '#C0613B', // clay
  breath: '#3E8391', // teal-blue
  reflection: '#6E5CA6', // lilac
  rest: '#8A5E96', // plum
};

/** Soft tints of each category color for filled badges / wash backgrounds. */
export const categoryTint: Record<Category, string> = {
  movement: '#F2E4DA',
  breath: '#DCEAEC',
  reflection: '#E7E2F0',
  rest: '#ECE1F0',
};

export const categoryLabel: Record<Category, string> = {
  movement: 'Movement',
  breath: 'Breath',
  reflection: 'Reflection',
  rest: 'Rest',
};

/**
 * One pictogram per category (Ionicons names), shared by the badge, the detail
 * hero and the summary so the icon language is identical everywhere.
 */
export const categoryIcon: Record<Category, string> = {
  movement: 'walk',
  breath: 'leaf',
  reflection: 'book',
  rest: 'moon',
};

/* ── Typography ─────────────────────────────────────────────────────────── */

/**
 * Font families. Names match the loaded @expo-google-fonts assets (weight is
 * encoded in the family, not `fontWeight`). Swap a face here and it changes
 * everywhere. Pairing: Fraunces (bold, high-contrast editorial display)
 * × Hanken Grotesk (all UI, body and data).
 */
export const fonts = {
  serif: 'Fraunces_700Bold',
  serifItalic: 'Fraunces_400Regular_Italic',
  sans: 'HankenGrotesk_400Regular',
  sansMedium: 'HankenGrotesk_500Medium',
  sansSemibold: 'HankenGrotesk_600SemiBold',
  sansBold: 'HankenGrotesk_700Bold',
  sansExtrabold: 'HankenGrotesk_800ExtraBold',
} as const;

/**
 * Type scale. Sizes run through `rf` so they scale with the device. The serif
 * carries the editorial moments (headlines, titles, hero numbers); the grotesk
 * carries everything that has to be read quickly or scanned as data.
 */
export const type = {
  hero: { fontFamily: fonts.serif, fontSize: rf(54), lineHeight: rf(58), letterSpacing: -1 },
  display: { fontFamily: fonts.serif, fontSize: rf(34), lineHeight: rf(40), letterSpacing: -0.5 },
  displayItalic: { fontFamily: fonts.serifItalic, fontSize: rf(34), lineHeight: rf(40), letterSpacing: -0.5 },
  title: { fontFamily: fonts.serif, fontSize: rf(27), lineHeight: rf(32), letterSpacing: -0.3 },
  heading: { fontFamily: fonts.sansSemibold, fontSize: rf(17), lineHeight: rf(23), letterSpacing: -0.2 },
  body: { fontFamily: fonts.sans, fontSize: rf(15), lineHeight: rf(22), letterSpacing: 0 },
  bodyLg: { fontFamily: fonts.sans, fontSize: rf(16), lineHeight: rf(25), letterSpacing: 0 },
  label: { fontFamily: fonts.sansSemibold, fontSize: rf(13), lineHeight: rf(18), letterSpacing: 0.2 },
  caption: { fontFamily: fonts.sansMedium, fontSize: rf(12), lineHeight: rf(16), letterSpacing: 0.2 },
  overline: { fontFamily: fonts.sansBold, fontSize: rf(11), lineHeight: rf(14), letterSpacing: 1.6 },
  stat: { fontFamily: fonts.sansExtrabold, fontSize: rf(28), lineHeight: rf(32), letterSpacing: -0.6 },
} as const;

/* ── Spacing, radius, elevation ─────────────────────────────────────────── */

/** 4-based spacing scale, responsively scaled. Referenced as spacing.md etc. */
export const spacing = {
  xs: ms(4),
  sm: ms(8),
  md: ms(12),
  lg: ms(16),
  xl: ms(24),
  xxl: ms(32),
  xxxl: ms(48),
} as const;

export const radius = {
  sm: ms(8),
  md: ms(12),
  lg: ms(18),
  xl: ms(24),
  pill: 999,
} as const;

/**
 * Elevation. A soft, warm-grey shadow grounds cards on the cream surface; the
 * `glow` is a gentle terracotta lift reserved for the single primary action.
 */
export const elevation = {
  card: {
    shadowColor: '#3A332B',
    shadowOpacity: 0.07,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  glow: {
    shadowColor: palette.accent,
    shadowOpacity: 0.28,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 5,
  },
} as const;

export const theme = {
  palette,
  categoryColor,
  categoryTint,
  categoryLabel,
  fonts,
  spacing,
  radius,
  type,
  elevation,
} as const;

export type Theme = typeof theme;
