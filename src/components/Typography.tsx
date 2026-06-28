import { memo } from 'react';
import { Text, StyleSheet, type StyleProp, type TextProps, type TextStyle } from 'react-native';

import { palette, type as typeScale } from '@/theme/tokens';

/** Every role in the type scale — the same keys defined in tokens. */
export type TypographyVariant = keyof typeof typeScale;

/** Semantic text colors, named so call sites read intent not hex. */
const TONES = {
  default: palette.ink,
  muted: palette.inkMuted,
  faint: palette.inkFaint,
  accent: palette.accent,
  gold: palette.gold,
  success: palette.success,
  danger: palette.danger,
  onAccent: palette.onAccent,
} as const;

export type TypographyTone = keyof typeof TONES;

type TypographyProps = TextProps & {
  /** Which step of the type scale to render. Defaults to body. */
  variant?: TypographyVariant;
  /** A semantic tone from the palette, or pass `color` for an exact value. */
  tone?: TypographyTone;
  /** Exact color override (e.g. a category hue). Wins over `tone`. */
  color?: string;
  align?: TextStyle['textAlign'];
  uppercase?: boolean;
  italic?: boolean;
  style?: StyleProp<TextStyle>;
  children: React.ReactNode;
};

/**
 * The one text primitive. Mirrors the project's design-tokens 1:1 — pass a
 * `variant` (a row of the type scale) and a `tone` (a palette color) instead of
 * spreading styles by hand. Keeping all type behind this component means a scale
 * change in tokens.ts updates every label in the app at once.
 *
 *   <Typography variant="display">Find your cadence</Typography>
 *   <Typography variant="label" tone="muted">3 complete</Typography>
 */
function TypographyComponent({
  variant = 'body',
  tone = 'default',
  color,
  align,
  uppercase,
  italic,
  style,
  children,
  ...rest
}: TypographyProps) {
  return (
    <Text
      {...rest}
      style={[
        typeScale[variant],
        { color: color ?? TONES[tone] },
        align != null && { textAlign: align },
        uppercase && styles.uppercase,
        italic && styles.italic,
        style,
      ]}
    >
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  uppercase: { textTransform: 'uppercase' },
  // Fraunces ships a true italic; the grotesk falls back gracefully.
  italic: { fontFamily: 'Fraunces_400Regular_Italic' },
});

export const Typography = memo(TypographyComponent);
