import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useAppTheme } from '../../theme/ThemeContext';
import { FONTS, RADII, SPACING } from '../../theme/tokens';
import type { MicroPracticeConfig } from '../../engine/types';
import { haptics } from '../../utils/haptics';

interface ReleaseGestureProps {
  config: MicroPracticeConfig;
  accentColor: string;
  ephemeralNote?: string;
  onComplete: () => void;
}

const HOLD_MS = 6000;

export function ReleaseGesture({
  config,
  accentColor,
  ephemeralNote,
  onComplete,
}: ReleaseGestureProps) {
  const { colors } = useAppTheme();
  const [holding, setHolding] = useState(false);
  const [released, setReleased] = useState(false);
  const [progress, setProgress] = useState(0);

  const rippleScale = useSharedValue(1);
  const stoneScale = useSharedValue(1);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startedAtRef = useRef<number>(0);

  const clearHoldTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    return clearHoldTimer;
  }, []);

  const handlePressIn = () => {
    if (released) return;
    setHolding(true);
    haptics.light();
    startedAtRef.current = Date.now();

    stoneScale.value = withTiming(0.92, { duration: 400, easing: Easing.out(Easing.quad) });
    rippleScale.value = withTiming(1.38, { duration: HOLD_MS, easing: Easing.out(Easing.cubic) });

    let lastTick = 0;
    timerRef.current = setInterval(() => {
      const elapsed = Date.now() - startedAtRef.current;
      const pct = Math.min(1, elapsed / HOLD_MS);
      setProgress(pct);

      const pulseStep = Math.floor(elapsed / 1200);
      if (pulseStep > lastTick && pct < 1) {
        lastTick = pulseStep;
        haptics.selection();
      }

      if (pct >= 1) {
        clearHoldTimer();
        setHolding(false);
        setReleased(true);
        haptics.success();
        stoneScale.value = withTiming(1, { duration: 500 });
      }
    }, 50);
  };

  const handlePressOut = () => {
    if (released) return;
    clearHoldTimer();
    setHolding(false);
    setProgress(0);
    stoneScale.value = withTiming(1, { duration: 280 });
    rippleScale.value = withTiming(1, { duration: 320 });
  };

  const rippleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: rippleScale.value }],
  }));

  const stoneStyle = useAnimatedStyle(() => ({
    transform: [{ scale: stoneScale.value }],
  }));

  return (
    <View style={styles.container}>
      <Text style={[styles.instruction, { color: colors.inkSecondary }]}>
        {config.instruction}
      </Text>

      {ephemeralNote && !released ? (
        <Text style={[styles.notePreview, { color: colors.inkPrimary }]}>
          “{ephemeralNote}”
        </Text>
      ) : null}

      <View style={styles.stage}>
        <Animated.View
          style={[
            styles.ripple,
            {
              borderColor: accentColor,
              opacity: released ? 0.15 : holding ? 0.45 : 0.2,
            },
            rippleStyle,
          ]}
        />
        <Pressable
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          disabled={released}
          accessibilityRole="button"
          accessibilityLabel="Press and hold to release"
        >
          <Animated.View
            style={[
              styles.stone,
              {
                backgroundColor: released ? `${accentColor}20` : colors.surface,
                borderColor: accentColor,
              },
              stoneStyle,
            ]}
          >
            <Text style={[styles.stoneLabel, { color: colors.inkPrimary }]}>
              {released
                ? 'Released'
                : holding
                ? `${Math.round(progress * 100)}%`
                : 'Hold here'}
            </Text>
          </Animated.View>
        </Pressable>
      </View>

      {released ? (
        <Pressable
          onPress={onComplete}
          style={({ pressed }) => [
            styles.btn,
            { backgroundColor: accentColor, opacity: pressed ? 0.88 : 1 },
          ]}
        >
          <Text style={styles.btnText}>Done</Text>
        </Pressable>
      ) : (
        <Text style={[styles.hint, { color: colors.inkMuted }]}>
          Hold gently for six seconds until the weight dissolves.
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: SPACING.lg,
  },
  instruction: {
    fontFamily: FONTS.sansRegular,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
  notePreview: {
    fontFamily: FONTS.serifItalic,
    fontSize: 18,
    textAlign: 'center',
  },
  stage: {
    width: 220,
    height: 220,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ripple: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    borderWidth: 1.5,
  },
  stone: {
    width: 150,
    height: 150,
    borderRadius: 75,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stoneLabel: {
    fontFamily: FONTS.serifMedium,
    fontSize: 20,
  },
  hint: {
    fontFamily: FONTS.sansRegular,
    fontSize: 13,
    textAlign: 'center',
  },
  btn: {
    width: '100%',
    borderRadius: RADII.pill,
    paddingVertical: 15,
    alignItems: 'center',
  },
  btnText: {
    color: '#FFFFFF',
    fontFamily: FONTS.sansSemiBold,
    fontSize: 15,
  },
});
