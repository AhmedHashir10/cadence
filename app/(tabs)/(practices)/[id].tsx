import { useCallback, useEffect, useRef } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';

import { Button } from '@/components/Button';
import { StarRating } from '@/components/StarRating';
import { StatePlaceholder } from '@/components/StatePlaceholder';
import { Typography } from '@/components/Typography';
import { useColumns } from '@/hooks/useColumns';
import { useMutatePractice } from '@/hooks/useMutatePractice';
import { usePractice } from '@/hooks/usePractice';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import {
  categoryColor,
  categoryIcon,
  categoryLabel,
  categoryTint,
  palette,
  radius,
  spacing,
} from '@/theme/tokens';
import { ms } from '@/theme/responsive';
import type { Rating } from '@/types/practice';

export default function PracticeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isWide } = useColumns();
  const reduced = useReducedMotion();
  const { data: practice, isPending, isError, refetch } = usePractice(id);
  const { complete, rate } = useMutatePractice(id);

  // Custom header so the back control gets real top margin (more on tablet) —
  // the native header pins it to the very top with no room to breathe.
  const goBack = useCallback(() => {
    // Fall back to the list when there's no history (e.g. opened via deep link).
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)/(practices)');
  }, [router]);

  const backBar = (
    <View style={[styles.topBar, { paddingTop: insets.top + (isWide ? spacing.xl : spacing.sm) }]}>
      <Pressable
        onPress={goBack}
        hitSlop={10}
        accessibilityRole="button"
        accessibilityLabel="Back to Practices"
        style={({ pressed }) => [styles.backBtn, pressed && styles.backPressed]}
      >
        <Ionicons name="arrow-back" size={ms(18)} color={palette.inkMuted} />
        <Typography variant="label" tone="muted">Practices</Typography>
      </Pressable>
    </View>
  );

  // One orchestrated entrance: the content settles in once on open.
  const enter = useRef(new Animated.Value(reduced ? 1 : 0)).current;
  useEffect(() => {
    if (reduced) return;
    const anim = Animated.timing(enter, { toValue: 1, duration: 420, useNativeDriver: true });
    anim.start();
    return () => anim.stop();
  }, [enter, reduced]);

  const onToggleComplete = useCallback(() => {
    const next = !practice?.completed_today;
    // Fire-and-forget UI feedback; the mutation owns correctness.
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    complete.mutate(next);
  }, [complete, practice?.completed_today]);

  const onRate = useCallback(
    (rating: Exclude<Rating, null>) => {
      Haptics.selectionAsync().catch(() => {});
      rate.mutate(rating);
    },
    [rate],
  );

  if (isPending) {
    return (
      <View style={styles.flex}>
        <Stack.Screen options={{ headerShown: false }} />
        {backBar}
        <StatePlaceholder variant="loading" />
      </View>
    );
  }
  if (isError || !practice) {
    return (
      <View style={styles.flex}>
        <Stack.Screen options={{ headerShown: false }} />
        {backBar}
        <StatePlaceholder
          variant="error"
          title="Couldn’t open this practice"
          onRetry={() => refetch()}
        />
      </View>
    );
  }

  const entranceStyle = {
    opacity: enter,
    transform: [
      { translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) },
    ],
  };

  return (
    <View style={styles.flex}>
      <Stack.Screen options={{ headerShown: false }} />
      {backBar}
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: insets.bottom + spacing.xl },
          isWide && styles.scrollWide,
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={[styles.content, isWide && styles.contentWide, entranceStyle]}>
          {/* Category hero — the practice's identity, in its own hue. */}
          <View style={[styles.hero, { backgroundColor: categoryTint[practice.category] }]}>
            <View style={styles.heroIcon}>
              <Ionicons
                name={categoryIcon[practice.category] as keyof typeof Ionicons.glyphMap}
                size={ms(30)}
                color={categoryColor[practice.category]}
              />
            </View>
            <Typography variant="label" color={categoryColor[practice.category]} uppercase>
              {categoryLabel[practice.category]}
            </Typography>
            <Typography variant="display" align="center" style={styles.heroTitle}>
              {practice.title}
            </Typography>
            <Typography variant="body" tone="muted">
              {practice.duration_minutes} minutes
            </Typography>
            {practice.completed_today && (
              <View style={styles.completedFlag}>
                <View style={styles.completedDot} />
                <Typography variant="label" tone="success">
                  Completed today
                </Typography>
              </View>
            )}
          </View>

          <Typography variant="bodyLg" style={styles.description}>
            {practice.description}
          </Typography>

          {/* Rating — optimistic mutation. Tap paints instantly. */}
          <View style={styles.panel}>
            <Typography variant="heading">How was it?</Typography>
            <Typography variant="caption" tone="muted">
              {practice.rating != null
                ? `You rated this ${practice.rating} of 5`
                : 'Rate this session (saved for today)'}
            </Typography>
            <StarRating value={practice.rating} onChange={onRate} size={34} />
          </View>

          {/* Complete — standard mutation with an honest pending state. */}
          <Button
            label={practice.completed_today ? 'Mark as not done' : 'Mark complete'}
            icon={practice.completed_today ? undefined : '✓'}
            onPress={onToggleComplete}
            loading={complete.isPending}
            variant={practice.completed_today ? 'secondary' : 'primary'}
            style={styles.cta}
            testID="mark-complete"
          />
          {complete.isError && (
            <Typography variant="caption" tone="danger" align="center">
              Couldn’t save that just now. Tap to try again.
            </Typography>
          )}
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  topBar: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xs,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 2,
    paddingVertical: spacing.xs,
    paddingRight: spacing.sm,
  },
  backPressed: {
    opacity: 0.5,
  },
  scroll: {
    padding: spacing.lg,
  },
  scrollWide: {
    alignItems: 'center',
  },
  content: {
    gap: spacing.lg,
  },
  contentWide: {
    // Cap line length on tablets / landscape so text stays readable, but keep
    // it wide enough that the iPad doesn't look indented with empty margins.
    maxWidth: 820,
    width: '100%',
  },
  hero: {
    borderRadius: radius.xl,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    gap: spacing.sm,
  },
  heroIcon: {
    width: ms(64),
    height: ms(64),
    borderRadius: ms(32),
    backgroundColor: palette.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  heroTitle: {
    marginTop: spacing.xs,
  },
  completedFlag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    marginTop: spacing.xs,
  },
  completedDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: palette.success,
  },
  description: {
    color: palette.ink,
  },
  panel: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: palette.hairline,
    borderRadius: radius.lg,
    backgroundColor: palette.surface,
    padding: spacing.lg,
    gap: spacing.md,
    alignItems: 'flex-start',
  },
  cta: {
    marginTop: spacing.sm,
  },
});
