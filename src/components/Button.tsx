import { memo } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { elevation, palette, radius, spacing, type as typeScale } from '@/theme/tokens';

type Variant = 'primary' | 'secondary' | 'ghost';

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: Variant;
  /** Drives the accent for primary / the text color for secondary & ghost. */
  accentColor?: string;
  loading?: boolean;
  disabled?: boolean;
  /** Optional leading glyph (kept as text so we ship no icon dependency). */
  icon?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

/**
 * The single button primitive. Three variants cover every call site:
 * `primary` (filled, the main action), `secondary` (outlined) and `ghost`
 * (text-only). Loading state swaps the label for a spinner and blocks taps so
 * a slow mutation can't be double-fired.
 */
function ButtonComponent({
  label,
  onPress,
  variant = 'primary',
  accentColor = palette.accent,
  loading = false,
  disabled = false,
  icon,
  style,
  testID,
}: ButtonProps) {
  const isDisabled = disabled || loading;
  const isPrimary = variant === 'primary';
  const textColor = isPrimary
    ? palette.onAccent
    : variant === 'ghost'
      ? accentColor
      : palette.ink;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => [
        styles.base,
        isPrimary ? [{ backgroundColor: accentColor }, styles.primaryGlow] : styles.outlinedBase,
        variant === 'ghost' && styles.ghost,
        pressed && !isDisabled && styles.pressed,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <View style={styles.row}>
          {icon != null && <Text style={[styles.icon, { color: textColor }]}>{icon}</Text>}
          <Text style={[styles.label, { color: textColor }]}>{label}</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 54,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  primaryGlow: {
    ...elevation.glow,
  },
  outlinedBase: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: palette.hairlineStrong,
  },
  ghost: {
    borderWidth: 0,
    minHeight: 44,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.99 }],
  },
  disabled: {
    opacity: 0.5,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  icon: {
    ...typeScale.heading,
  },
  label: {
    ...typeScale.heading,
  },
});

export const Button = memo(ButtonComponent);
