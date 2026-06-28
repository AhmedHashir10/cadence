import { memo } from 'react';
import {
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { palette, radius, elevation, spacing } from '@/theme/tokens';

type CardProps = {
  children: React.ReactNode;
  /** When provided the whole card becomes a pressable surface. */
  onPress?: () => void;
  /** A category color painted as a left spine — the app's visual signature. */
  spineColor?: string;
  /** Override the inner content padding (defaults to spacing.lg). */
  padding?: number;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  testID?: string;
};

/**
 * The one surface primitive in the app. Both the Practices list rows and the
 * Summary stat tiles are built on this, which is why it stays unopinionated
 * about its contents: it owns elevation, radius, the optional category spine
 * and the pressed state, nothing more.
 *
 * Memoised because the list renders 120 of these — see PracticeCard for the
 * referential-stability contract that makes the memo actually pay off.
 */
function CardComponent({
  children,
  onPress,
  spineColor,
  padding,
  style,
  accessibilityLabel,
  accessibilityHint,
  testID,
}: CardProps) {
  const body = (
    <View style={[styles.inner, spineColor != null && styles.innerWithSpine]}>
      {spineColor != null && <View style={[styles.spine, { backgroundColor: spineColor }]} />}
      <View style={[styles.content, padding != null && { padding }]}>{children}</View>
    </View>
  );

  if (!onPress) {
    return (
      <View style={[styles.card, style]} testID={testID}>
        {body}
      </View>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      style={({ pressed }) => [styles.card, pressed && styles.pressed, style]}
    >
      {body}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: palette.hairline,
    overflow: 'hidden',
    ...elevation.card,
  },
  pressed: {
    backgroundColor: palette.surfaceRaised,
    transform: [{ scale: 0.99 }],
  },
  inner: {
    flexDirection: 'row',
  },
  innerWithSpine: {
    // spine sits flush to the left edge
  },
  spine: {
    width: 3,
  },
  content: {
    flex: 1,
    padding: spacing.lg,
  },
});

export const Card = memo(CardComponent);
