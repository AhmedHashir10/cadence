import { ScrollView, StyleSheet, View } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CadenceMeter } from '@/components/CadenceMeter';
import { Card } from '@/components/Card';
import { StarRating } from '@/components/StarRating';
import { StatePlaceholder } from '@/components/StatePlaceholder';
import { Typography } from '@/components/Typography';
import { useSummary } from '@/hooks/useSummary';
import {
  categoryColor,
  categoryIcon,
  categoryLabel,
  palette,
  radius,
  spacing,
} from '@/theme/tokens';
import { ms } from '@/theme/responsive';
import { cadenceRatio, DAILY_GOAL } from '@/utils/summary';
import { CATEGORIES, type Category, type Rating } from '@/types/practice';

/**
 * Today's Summary. Every number here is derived from the shared practices cache
 * via `useSummary` → `computeSummary` — there is no summary-specific state, so
 * switching to this tab after completing something shows the new totals at once.
 */
export default function SummaryScreen() {
  const insets = useSafeAreaInsets();
  const { summary, isPending, isError } = useSummary();

  if (isPending) return <StatePlaceholder variant="loading" />;
  if (isError) return <StatePlaceholder variant="error" />;

  const { completedCount, total, averageRating, totalMinutes, byCategory, topCategory } = summary;
  const avgDisplay = averageRating != null ? averageRating.toFixed(1) : '—';
  // Bars show each category's SHARE of today's completions (they sum to 100%),
  // so a category is only "full" if everything done today was that category.
  const completedDenom = Math.max(1, completedCount);
  const remaining = Math.max(0, DAILY_GOAL - completedCount);

  return (
    <ScrollView
      contentContainerStyle={[
        styles.scroll,
        { paddingTop: insets.top + spacing.lg, paddingBottom: insets.bottom + spacing.xl },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.brandRow}>
        <View style={styles.mark}>
          <MaterialCommunityIcons name="asterisk" size={ms(24)} color={palette.onAccent} />
        </View>
        <View style={styles.brandText}>
          <Typography variant="overline" tone="muted" uppercase>
            Today
          </Typography>
          <Typography variant="display">Summary</Typography>
        </View>
      </View>
      <Typography variant="body" tone="muted" style={styles.subtitle}>
        Your practice at a glance.
      </Typography>

      {/* Cadence meter — the day's tempo toward a gentle goal. */}
      <Card style={styles.brandCard} padding={spacing.lg}>
        <Typography variant="overline" tone="muted" uppercase>
          Today’s rhythm
        </Typography>
        <CadenceMeter ratio={cadenceRatio(completedCount)} style={styles.meter} />
        <Typography variant="caption" tone="muted">
          {completedCount >= DAILY_GOAL
            ? `Goal of ${DAILY_GOAL} reached — beautifully kept`
            : `${completedCount} of ${DAILY_GOAL} done · ${remaining} more to reach today’s goal`}
        </Typography>
      </Card>

      {/* Four headline metrics */}
      <View style={styles.grid}>
        <StatTile label="Completed" value={String(completedCount)} sub="practices" />
        <StatTile label="Avg rating" value={avgDisplay} sub="across completed">
          <View style={styles.stars}>
            <StarRating
              value={(averageRating ? Math.round(averageRating) : null) as Rating}
              size={13}
            />
          </View>
        </StatTile>
        <StatTile label="Minutes" value={String(totalMinutes)} sub="invested today" />
        <TopCategoryTile category={topCategory} />
      </View>

      {/* Category breakdown */}
      <Card style={styles.brandCard} padding={spacing.xl}>
        <Typography variant="title">By category</Typography>
        <View style={styles.bars}>
          {CATEGORIES.map((c) => (
            <CategoryBar key={c} category={c} count={byCategory[c]} total={completedDenom} />
          ))}
        </View>
      </Card>

      {completedCount === 0 && (
        <Typography variant="caption" tone="muted" style={styles.emptyNote}>
          Complete a practice to see it counted here.
        </Typography>
      )}
    </ScrollView>
  );
}

function StatTile({
  label,
  value,
  sub,
  children,
}: {
  label: string;
  value: string;
  sub: string;
  children?: React.ReactNode;
}) {
  return (
    <Card style={[styles.tile, styles.brandCard]} padding={spacing.md}>
      <Typography variant="overline" tone="muted" uppercase>
        {label}
      </Typography>
      <Typography variant="stat" style={styles.tileValue}>
        {value}
      </Typography>
      {children}
      <Typography variant="caption" tone="muted">
        {sub}
      </Typography>
    </Card>
  );
}

function TopCategoryTile({ category }: { category: Category | null }) {
  return (
    <Card style={[styles.tile, styles.brandCard]} padding={spacing.md}>
      <Typography variant="overline" tone="muted" uppercase>
        Top category
      </Typography>
      {category ? (
        <>
          <View style={[styles.topIcon, { backgroundColor: `${categoryColor[category]}22` }]}>
            <Ionicons
              name={categoryIcon[category] as keyof typeof Ionicons.glyphMap}
              size={ms(20)}
              color={categoryColor[category]}
            />
          </View>
          <Typography variant="heading">{categoryLabel[category]}</Typography>
        </>
      ) : (
        <>
          <Typography variant="stat" style={styles.tileValue}>
            —
          </Typography>
          <Typography variant="caption" tone="muted">
            none yet
          </Typography>
        </>
      )}
    </Card>
  );
}

function CategoryBar({
  category,
  count,
  total,
}: {
  category: Category;
  count: number;
  total: number;
}) {
  return (
    <View style={styles.barRow}>
      <View style={styles.barLabel}>
        <Ionicons
          name={categoryIcon[category] as keyof typeof Ionicons.glyphMap}
          size={ms(14)}
          color={categoryColor[category]}
        />
        <Typography variant="label">{categoryLabel[category]}</Typography>
      </View>
      <View style={styles.barTrack}>
        <View
          style={[
            styles.barFill,
            { width: `${(count / total) * 100}%`, backgroundColor: categoryColor[category] },
          ]}
        />
      </View>
      <Typography variant="label" style={styles.barCount}>
        {count}
      </Typography>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  mark: {
    width: ms(52),
    height: ms(52),
    borderRadius: ms(26),
    backgroundColor: palette.brand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandText: {
    flex: 1,
    gap: 2,
  },
  subtitle: {
    marginTop: -spacing.xs,
    marginBottom: spacing.xs,
  },
  // A soft brand-colored outline ties the cards to the app's identity.
  brandCard: {
    borderColor: palette.accent,
  },
  meter: {
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  tile: {
    // Two per row, accounting for the gap between them.
    flexBasis: '47%',
    flexGrow: 1,
    minHeight: ms(92),
    gap: 2,
  },
  tileValue: {
    marginTop: 2,
  },
  stars: {
    marginTop: spacing.xs,
  },
  topIcon: {
    width: ms(40),
    height: ms(40),
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xs,
    marginBottom: spacing.xs,
  },
  bars: {
    gap: spacing.lg,
    marginTop: spacing.lg,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  barLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 1,
    width: ms(110),
  },
  barTrack: {
    flex: 1,
    height: ms(10),
    borderRadius: radius.pill,
    backgroundColor: palette.surfaceRaised,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: radius.pill,
  },
  barCount: {
    width: ms(24),
    textAlign: 'right',
  },
  emptyNote: {
    paddingHorizontal: spacing.xs,
  },
});
