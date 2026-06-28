import { memo, useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { palette, spacing } from '@/theme/tokens';
import type { Rating } from '@/types/practice';

type StarRatingProps = {
  value: Rating;
  /** Omit to render a read-only display (used on cards). */
  onChange?: (rating: Exclude<Rating, null>) => void;
  size?: number;
  disabled?: boolean;
};

const STARS = [1, 2, 3, 4, 5] as const;

/**
 * Star rating used in two modes from one component:
 *   - interactive (Detail screen) when `onChange` is passed,
 *   - read-only (list/summary) when it isn't.
 * Filled vs empty is a glyph swap rather than two icons, so there's no asset
 * dependency. Each star is an individual touch target with its own a11y label.
 */
function StarRatingComponent({ value, onChange, size = 22, disabled = false }: StarRatingProps) {
  const current = value ?? 0;
  const interactive = onChange != null && !disabled;

  const handlePress = useCallback(
    (star: Exclude<Rating, null>) => onChange?.(star),
    [onChange],
  );

  return (
    <View
      style={styles.row}
      accessibilityRole={interactive ? 'adjustable' : 'image'}
      accessibilityLabel={value == null ? 'Not rated' : `Rated ${value} out of 5`}
    >
      {STARS.map((star) => {
        const filled = star <= current;
        const glyph = (
          <Text style={[{ fontSize: size }, filled ? styles.filled : styles.empty]}>
            {filled ? '★' : '☆'}
          </Text>
        );
        if (!interactive) {
          return <View key={star}>{glyph}</View>;
        }
        return (
          <Pressable
            key={star}
            onPress={() => handlePress(star)}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel={`Rate ${star} star${star > 1 ? 's' : ''}`}
            style={({ pressed }) => [styles.touch, pressed && styles.pressed]}
          >
            {glyph}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  touch: {
    padding: 2,
  },
  pressed: {
    opacity: 0.6,
    transform: [{ scale: 1.1 }],
  },
  filled: {
    color: palette.gold,
  },
  empty: {
    color: palette.inkFaint,
  },
});

export const StarRating = memo(StarRatingComponent);
