import { memo, useEffect, useRef } from 'react';
import { Animated, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useReducedMotion } from '@/hooks/useReducedMotion';
import { palette, radius } from '@/theme/tokens';
import { ms } from '@/theme/responsive';

type CadenceMeterProps = {
  /** Progress through the day, 0–1. Drives how far the tempo fills. */
  ratio: number;
  /** How many measure ticks to draw. More ticks → finer-grained tempo. */
  ticks?: number;
  /** Tick height in px (the row is this tall; "beat" ticks reach the top). */
  height?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

/**
 * The Cadence meter — the app's signature. A metronome scale of measure ticks
 * that light, left to right, to the day's tempo. Every fourth tick is a taller
 * "beat", so the row reads as musical measures rather than a plain progress bar.
 * It fills with a single eased sweep on mount, or snaps into place when the OS
 * asks for reduced motion.
 */
function CadenceMeterComponent({
  ratio,
  ticks = 24,
  height = ms(24),
  style,
  testID,
}: CadenceMeterProps) {
  const clamped = Math.max(0, Math.min(1, ratio));
  const reduced = useReducedMotion();
  const progress = useRef(new Animated.Value(reduced ? clamped : 0)).current;

  useEffect(() => {
    if (reduced) {
      progress.setValue(clamped);
      return;
    }
    const anim = Animated.timing(progress, {
      toValue: clamped,
      duration: 900,
      useNativeDriver: true,
    });
    anim.start();
    return () => anim.stop();
  }, [clamped, reduced, progress]);

  return (
    <View
      style={[styles.row, { height }, style]}
      testID={testID}
      accessibilityRole="progressbar"
      accessibilityValue={{ now: Math.round(clamped * 100), min: 0, max: 100 }}
    >
      {Array.from({ length: ticks }).map((_, i) => {
        const isBeat = i % 4 === 0;
        const opacity = progress.interpolate({
          inputRange: [i / ticks, (i + 1) / ticks],
          outputRange: [0, 1],
          extrapolate: 'clamp',
        });
        return (
          <View key={i} style={[styles.slot, { height }]}>
            <View
              style={[
                styles.tick,
                { height: isBeat ? height : height * 0.55, backgroundColor: palette.hairlineStrong },
              ]}
            />
            <Animated.View
              style={[styles.tick, styles.litTick, { height: isBeat ? height : height * 0.55, opacity }]}
            />
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  slot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  tick: {
    width: ms(2),
    borderRadius: radius.pill,
  },
  litTick: {
    position: 'absolute',
    bottom: 0,
    left: '50%',
    marginLeft: -ms(1),
    width: ms(2),
    backgroundColor: palette.accent,
    shadowColor: palette.accent,
    shadowOpacity: 0.6,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 0 },
  },
});

export const CadenceMeter = memo(CadenceMeterComponent);
