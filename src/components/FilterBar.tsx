import { memo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { categoryColor, categoryLabel, palette, radius, spacing, type as typeScale } from '@/theme/tokens';
import { CATEGORIES, type Category, type Practice } from '@/types/practice';

/**
 * The lenses you can put on the list — by status (what's marked / rated) and by
 * category. Status and category are the same single-select control so the
 * filtering stays simple and predictable.
 */
export type PracticeFilter = 'all' | 'todo' | 'done' | 'rated' | 'unrated' | Category;

const CATEGORY_KEYS = CATEGORIES as readonly Category[];

function isCategory(filter: PracticeFilter): filter is Category {
  return (CATEGORY_KEYS as readonly string[]).includes(filter);
}

export const FILTERS: { key: PracticeFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'todo', label: 'To do' },
  { key: 'done', label: 'Done' },
  { key: 'rated', label: 'Rated' },
  { key: 'unrated', label: 'Unrated' },
  ...CATEGORY_KEYS.map((c) => ({ key: c, label: categoryLabel[c] })),
];

/** Pure predicate per filter — also used by the screen to count matches. */
export function matchesFilter(p: Practice, filter: PracticeFilter): boolean {
  switch (filter) {
    case 'all':
      return true;
    case 'todo':
      return !p.completed_today;
    case 'done':
      return p.completed_today;
    case 'rated':
      return p.rating != null;
    case 'unrated':
      return p.rating == null;
    default:
      return p.category === filter;
  }
}

type FilterBarProps = {
  value: PracticeFilter;
  onChange: (filter: PracticeFilter) => void;
  /** How many practices each lens currently matches, for the chip counts. */
  counts: Record<PracticeFilter, number>;
};

/**
 * A single-select row of lenses over the list. Horizontally scrollable so it
 * never crowds a small screen, and each chip carries its live count so you can
 * see at a glance how much is still to do or still unrated.
 */
function FilterBarComponent({ value, onChange, counts }: FilterBarProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
      accessibilityRole="tablist"
    >
      {FILTERS.map(({ key, label }) => {
        const selected = key === value;
        return (
          <Pressable
            key={key}
            onPress={() => onChange(key)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={`${label}, ${counts[key]} practices`}
            style={({ pressed }) => [
              styles.chip,
              selected && styles.chipSelected,
              pressed && !selected && styles.chipPressed,
            ]}
          >
            {isCategory(key) && (
              <View style={[styles.dot, { backgroundColor: categoryColor[key] }]} />
            )}
            <Text style={[styles.label, selected && styles.labelSelected]}>{label}</Text>
            <View style={[styles.count, selected && styles.countSelected]}>
              <Text style={[styles.countText, selected && styles.countTextSelected]}>
                {counts[key]}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: palette.hairlineStrong,
    backgroundColor: palette.surface,
  },
  chipSelected: {
    backgroundColor: palette.accentSoft,
    borderColor: palette.accent,
  },
  chipPressed: {
    backgroundColor: palette.surfaceRaised,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  label: {
    ...typeScale.label,
    color: palette.inkMuted,
  },
  labelSelected: {
    color: palette.ink,
  },
  count: {
    minWidth: spacing.lg + spacing.xs,
    alignItems: 'center',
    paddingHorizontal: spacing.xs,
    paddingVertical: 1,
    borderRadius: radius.pill,
    backgroundColor: palette.surfaceRaised,
  },
  countSelected: {
    backgroundColor: palette.accent,
  },
  countText: {
    ...typeScale.caption,
    color: palette.inkMuted,
  },
  countTextSelected: {
    color: palette.onAccent,
  },
});

export const FilterBar = memo(FilterBarComponent);
