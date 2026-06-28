import { memo } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { palette, spacing, type as typeScale } from '@/theme/tokens';

type StatePlaceholderProps = {
  variant: 'loading' | 'error' | 'empty';
  title?: string;
  message?: string;
  onRetry?: () => void;
  testID?: string;
};

/**
 * One component for the three non-happy list states. Centralising them keeps
 * the copy consistent and gives every screen the same loading/error/empty
 * treatment for free. Copy follows the rule "an empty screen is an invitation
 * to act" and "errors explain what happened and how to fix it".
 */
const DEFAULTS = {
  loading: { title: 'Loading practices', message: 'Gathering today’s practices…' },
  error: {
    title: 'Couldn’t load practices',
    message: 'Something went wrong reaching the server. Check your connection and try again.',
  },
  empty: {
    title: 'No practices yet',
    message: 'When practices are added they’ll show up here, ready to begin.',
  },
} as const;

function StatePlaceholderComponent({
  variant,
  title,
  message,
  onRetry,
  testID,
}: StatePlaceholderProps) {
  const fallback = DEFAULTS[variant];
  return (
    <View style={styles.container} testID={testID}>
      {variant === 'loading' ? (
        <ActivityIndicator size="large" color={palette.ink} />
      ) : (
        <Text style={styles.glyph}>{variant === 'error' ? '⚠' : '◍'}</Text>
      )}
      <Text style={styles.title}>{title ?? fallback.title}</Text>
      <Text style={styles.message}>{message ?? fallback.message}</Text>
      {variant === 'error' && onRetry && (
        <Button label="Try again" onPress={onRetry} variant="secondary" style={styles.retry} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xxl,
    gap: spacing.md,
  },
  glyph: {
    fontSize: 40,
    color: palette.inkMuted,
  },
  title: {
    ...typeScale.title,
    color: palette.ink,
    textAlign: 'center',
  },
  message: {
    ...typeScale.body,
    color: palette.inkMuted,
    textAlign: 'center',
  },
  retry: {
    marginTop: spacing.sm,
    minWidth: 160,
  },
});

export const StatePlaceholder = memo(StatePlaceholderComponent);
