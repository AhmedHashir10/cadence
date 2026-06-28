import { useCallback, useMemo, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FilterBar, FILTERS, matchesFilter, type PracticeFilter } from '@/components/FilterBar';
import { PracticeCard } from '@/components/PracticeCard';
import { StatePlaceholder } from '@/components/StatePlaceholder';
import { Typography } from '@/components/Typography';
import { useColumns } from '@/hooks/useColumns';
import { usePractices } from '@/hooks/usePractices';
import { palette, spacing } from '@/theme/tokens';
import { ms } from '@/theme/responsive';
import type { Practice } from '@/types/practice';

export default function PracticesListScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { numColumns } = useColumns();
  const { data, isPending, isError, refetch, isRefetching } = usePractices();
  const [filter, setFilter] = useState<PracticeFilter>('all');

  // ONE stable handler for every row — the referential-stability half of the
  // memoisation contract (PracticeCard is the other half).
  const handlePress = useCallback(
    (id: string) => router.push(`/(tabs)/(practices)/${id}`),
    [router],
  );

  const renderItem = useCallback(
    ({ item }: { item: Practice }) => (
      <View style={styles.cell}>
        <PracticeCard practice={item} onPress={handlePress} />
      </View>
    ),
    [handlePress],
  );

  // Live count per lens (drives the chip badges) — computed once per data change.
  const counts = useMemo(() => {
    const base = Object.fromEntries(
      FILTERS.map(({ key }) => [key, 0]),
    ) as Record<PracticeFilter, number>;
    if (!data) return base;
    for (const p of data) {
      for (const { key } of FILTERS) {
        if (matchesFilter(p, key)) base[key] += 1;
      }
    }
    return base;
  }, [data]);

  const visible = useMemo(
    () => (data ? data.filter((p) => matchesFilter(p, filter)) : []),
    [data, filter],
  );

  // ── Loading: first load only (pull-to-refresh keeps the list visible) ──
  if (isPending) {
    return <StatePlaceholder variant="loading" testID="list-loading" />;
  }

  // ── Error ──
  if (isError) {
    return <StatePlaceholder variant="error" onRetry={() => refetch()} testID="list-error" />;
  }

  // ── Empty (no data at all) ──
  if (data.length === 0) {
    return <StatePlaceholder variant="empty" testID="list-empty" />;
  }

  const completedToday = data.filter((p) => p.completed_today).length;

  return (
    <FlashList
      // numColumns as a key forces a clean remount when orientation flips
      // between phone (1) and tablet (2) — avoids stale cell measurements.
      key={`cols-${numColumns}`}
      data={visible}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      numColumns={numColumns}
      ListHeaderComponent={
        <ListHeader
          total={data.length}
          completed={completedToday}
          filter={filter}
          counts={counts}
          onFilter={setFilter}
        />
      }
      ListEmptyComponent={<FilteredEmpty filter={filter} />}
      contentContainerStyle={{
        paddingHorizontal: spacing.sm,
        paddingTop: insets.top,
        paddingBottom: insets.bottom + spacing.xl,
      }}
      refreshControl={
        <RefreshControl
          refreshing={isRefetching}
          onRefresh={refetch}
          tintColor={palette.inkMuted}
        />
      }
      testID="practices-list"
    />
  );
}

const keyExtractor = (item: Practice) => item.id;

function ListHeader({
  total,
  completed,
  filter,
  counts,
  onFilter,
}: {
  total: number;
  completed: number;
  filter: PracticeFilter;
  counts: Record<PracticeFilter, number>;
  onFilter: (f: PracticeFilter) => void;
}) {
  return (
    <View style={styles.header}>
      <View style={styles.brandRow}>
        <View style={styles.mark}>
          <MaterialCommunityIcons name="asterisk" size={ms(24)} color={palette.onAccent} />
        </View>
        <View style={styles.brandText}>
          <Typography variant="overline" tone="muted" uppercase>
            Today
          </Typography>
          <Typography variant="display">Daily Practices</Typography>
        </View>
      </View>

      <Typography variant="body" tone="muted" style={styles.subline}>
        {total} practices · {completed} completed today
      </Typography>

      <View style={styles.filters}>
        <FilterBar value={filter} onChange={onFilter} counts={counts} />
      </View>
    </View>
  );
}

const FILTERED_EMPTY_COPY: Partial<Record<PracticeFilter, string>> = {
  all: 'Nothing here yet.',
  todo: 'Everything is done for today. Rest well.',
  done: 'Nothing marked complete yet. Open a practice to begin.',
  rated: 'No ratings yet. Finish a practice and tell us how it felt.',
  unrated: 'Every completed practice is rated. Nicely kept.',
};

function FilteredEmpty({ filter }: { filter: PracticeFilter }) {
  return (
    <View style={styles.filteredEmpty}>
      <Typography variant="body" tone="muted" align="center">
        {FILTERED_EMPTY_COPY[filter] ?? 'No practices match this filter.'}
      </Typography>
    </View>
  );
}

const styles = StyleSheet.create({
  cell: {
    flex: 1,
    paddingHorizontal: spacing.sm,
    marginBottom: spacing.md,
  },
  header: {
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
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
  subline: {
    marginTop: -spacing.xs,
  },
  filters: {
    marginTop: spacing.xs,
    marginHorizontal: -spacing.sm,
  },
  filteredEmpty: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxl,
    alignItems: 'center',
  },
});
