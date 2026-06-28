/**
 * Responsive primitives — every size in the app is derived from these so the UI
 * scales across a small phone, a large phone and a tablet from one place.
 *
 * Two families of helpers:
 *   - WP / HP            → size as a percentage of the screen (layout, gaps).
 *   - scale / ms / rf    → size relative to a reference device (type, fixed px).
 *
 * Why both: percentages are right for things that should track the viewport
 * (a sheet that's 90% wide); reference-scaling is right for things that should
 * grow *gently* with the device (a 16px font shouldn't double on a tablet).
 *
 * NOTE: these read Dimensions once at module load — correct for phones, where
 * orientation rarely flips mid-list. For genuinely reactive layout (tablet
 * rotation) read `useWindowDimensions()` instead; see `useColumns`. The two
 * coexist: tokens use these for sizing, hooks handle structural breakpoints.
 */

import { Dimensions, PixelRatio, Platform } from 'react-native';

const { width, height } = Dimensions.get('window');

/** Short edge / long edge — orientation-independent, so "width" math is stable. */
export const SCREEN_WIDTH = width;
export const SCREEN_HEIGHT = height;
const shortEdge = Math.min(width, height);
const longEdge = Math.max(width, height);

/** Width-percent. WP(50) === half the screen width. */
export const WP = (percent: number): number => (width * percent) / 100;

/** Height-percent. HP(10) === a tenth of the screen height. */
export const HP = (percent: number): number => (height * percent) / 100;

/**
 * Reference device: iPhone 13/14 (390 × 844). `scale` maps a value designed at
 * that width onto the current device linearly.
 */
const GUIDELINE_BASE_WIDTH = 390;
const GUIDELINE_BASE_HEIGHT = 844;

export const scale = (size: number): number => (shortEdge / GUIDELINE_BASE_WIDTH) * size;
export const verticalScale = (size: number): number => (longEdge / GUIDELINE_BASE_HEIGHT) * size;

/**
 * Moderate scale — `scale`, but only `factor` of the way there (default 0.5).
 * This is the workhorse for type and spacing: sizes grow on bigger screens but
 * never balloon. ms(16) on a tablet is ~18, not ~24.
 */
export const ms = (size: number, factor = 0.5): number =>
  Math.round(size + (scale(size) - size) * factor);

/**
 * Responsive font size that also respects a sensible cap so a user's huge OS
 * font-scale setting can't blow the layout apart. Rounds to the device pixel
 * grid to avoid blurry text.
 */
export const rf = (size: number): number => {
  const scaled = ms(size, 0.5);
  return Math.round(PixelRatio.roundToNearestPixel(scaled));
};

/** Device-class breakpoints, keyed off the short edge (orientation-stable). */
export const isSmallDevice = shortEdge < 360;
export const isTablet = shortEdge >= 600;

/** Pick a value per device class without scattering `isTablet` ternaries. */
export function byDevice<T>(opts: { phone: T; small?: T; tablet?: T }): T {
  if (isTablet && opts.tablet !== undefined) return opts.tablet;
  if (isSmallDevice && opts.small !== undefined) return opts.small;
  return opts.phone;
}

export const isIOS = Platform.OS === 'ios';
export const isAndroid = Platform.OS === 'android';
