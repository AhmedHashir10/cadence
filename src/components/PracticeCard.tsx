import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/Card';
import { CategoryBadge } from '@/components/CategoryBadge';
import { StarRating } from '@/components/StarRating';
import { categoryColor, palette, radius, spacing, type as typeScale } from '@/theme/tokens';
import type { Practice } from '@/types/practice';

type PracticeCardProps = {
  practice: Practice;
  /**
   * Receives the id (not a fresh closure per row). The parent passes ONE stable
   * callback for the whole list, which — together with `memo` — is what stops a
   * single mutation from re-rendering all 120 rows. See FlashList renderItem.
   */
  onPress: (id: string) => void;
};

function PracticeCardComponent({ practice, onPress }: PracticeCardProps) {
  const accent = categoryColor[practice.category];

  return (
    <Card
      spineColor={accent}
      onPress={() => onPress(practice.id)}
      accessibilityLabel={`${practice.title}, ${practice.duration_minutes} minutes`}
      accessibilityHint="Opens the practice detail"
      testID={`practice-card-${practice.id}`}
    >
      <View style={styles.topRow}>
        <CategoryBadge category={practice.category} />
        {practice.completed_today && (
          <View style={styles.doneTag}>
            <Text style={styles.doneTagText}>✓ Done</Text>
          </View>
        )}
      </View>

      <Text style={styles.title} numberOfLines={1}>
        {practice.title}
      </Text>
      <Text style={styles.description} numberOfLines={2}>
        {practice.description}
      </Text>

      <View style={styles.footer}>
        <Text style={styles.duration}>{practice.duration_minutes} min</Text>
        {practice.rating != null ? (
          <StarRating value={practice.rating} size={14} />
        ) : (
          <Text style={styles.unrated}>Not rated</Text>
        )}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  doneTag: {
    backgroundColor: palette.successSoft,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  doneTagText: {
    ...typeScale.label,
    color: palette.success,
  },
  title: {
    ...typeScale.heading,
    color: palette.ink,
    marginBottom: spacing.xs,
  },
  description: {
    ...typeScale.body,
    color: palette.inkMuted,
    marginBottom: spacing.md,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  duration: {
    ...typeScale.label,
    color: palette.ink,
  },
  unrated: {
    ...typeScale.caption,
    color: palette.inkMuted,
  },
});

/**
 * Custom equality: re-render a row only when *its* data identity or the press
 * handler changes. With immutable cache updates (we replace just the mutated
 * row object) only the touched row gets a new reference, so exactly one card
 * re-renders per mutation instead of the whole list.
 */
export const PracticeCard = memo(
  PracticeCardComponent,
  (prev, next) => prev.practice === next.practice && prev.onPress === next.onPress,
);
