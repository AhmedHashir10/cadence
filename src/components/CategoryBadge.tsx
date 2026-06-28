import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import {
  categoryColor,
  categoryIcon,
  categoryLabel,
  categoryTint,
  radius,
  spacing,
  type as typeScale,
} from '@/theme/tokens';
import { ms } from '@/theme/responsive';
import type { Category } from '@/types/practice';

/** Small pill that names a category in its own hue. Pure & memoised. */
function CategoryBadgeComponent({ category }: { category: Category }) {
  const color = categoryColor[category];
  return (
    <View style={[styles.badge, { backgroundColor: categoryTint[category] }]}>
      <Ionicons name={categoryIcon[category] as keyof typeof Ionicons.glyphMap} size={ms(13)} color={color} />
      <Text style={[styles.text, { color }]}>{categoryLabel[category]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.xs + 1,
    paddingVertical: spacing.xs + 1,
    paddingHorizontal: spacing.sm + 2,
    borderRadius: radius.pill,
  },
  text: {
    ...typeScale.label,
  },
});

export const CategoryBadge = memo(CategoryBadgeComponent);
