import React, { useEffect, useState } from 'react';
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

interface BreathPacerProps {
  config: MicroPracticeConfig;
  accentColor: string;
  onComplete: () => void;
}

type Phase = 'ready' | 'inhale' | 'hold' | 'exhale' | 'done';

export function BreathPacer({ config, accentColor, onComplete }: BreathPacerProps) {
  const { colors } = useAppTheme();
  const pattern = config.breathPattern ?? {
    inhale: 4,
    hold: 2,
    exhale: 6,
    cycles: 3,
  };

  const [phase, setPhase] = useState<Phase>('ready');
  const [cycle, setCycle] = useState(1);
  const [secondsLeft, setSecondsLeft] = useState(pattern.inhale);
  const scale = useSharedValue(0.62);

  useEffect(() => {
    if (phase === 'ready' || phase === 'done') return;

    const tick = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;

        if (phase === 'inhale') {
          haptics.light();
          setPhase('hold');
          return pattern.hold;
        }
        if (phase === 'hold') {
          haptics.light();
          setPhase('exhale');
          scale.value = withTiming(0.62, {
            duration: pattern.exhale * 1000,
            easing: Easing.inOut(Easing.sin),
          });
          return pattern.exhale;
        }
        // phase === 'exhale'
        if (cycle < pattern.cycles) {
          haptics.light();
          setCycle((c) => c + 1);
          setPhase('inhale');
          scale.value = withTiming(1, {
            duration: pattern.inhale * 1000,
            easing: Easing.inOut(Easing.sin),
          });
          return pattern.inhale;
        }
        haptics.success();
        setPhase('done');
        return 0;
      });
    }, 1000);

    return () => clearInterval(tick);
  }, [phase, cycle, pattern.cycles, pattern.exhale, pattern.hold, pattern.inhale, scale]);

  const start = () => {
    haptics.light();
    setCycle(1);
    setPhase('inhale');
    setSecondsLeft(pattern.inhale);
    scale.value = withTiming(1, {
      duration: pattern.inhale * 1000,
      easing: Easing.inOut(Easing.sin),
    });
  };

  const orbStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const phaseLabel: Record<Phase, string> = {
    ready: 'Begin',
    inhale: 'Inhale',
    hold: 'Hold',
    exhale: 'Exhale',
    done: 'Still',
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.instruction, { color: colors.inkSecondary }]}>
        {config.instruction}
      </Text>

      <View style={styles.orbStage}>
        <View style={[styles.outerRing, { borderColor: colors.borderStrong }]}>
          <Animated.View
            style={[
              styles.orb,
              { backgroundColor: `${accentColor}28`, borderColor: accentColor },
              orbStyle,
            ]}
          />
          <View style={styles.centerOverlay}>
            <Text style={[styles.phaseText, { color: colors.inkPrimary }]}>
              {phaseLabel[phase]}
            </Text>
            {phase !== 'ready' && phase !== 'done' ? (
              <Text style={[styles.counterText, { color: colors.inkSecondary }]}>
                {secondsLeft}s · {cycle}/{pattern.cycles}
              </Text>
            ) : null}
          </View>
        </View>
      </View>

      {phase === 'ready' ? (
        <Pressable
          onPress={start}
          style={({ pressed }) => [
            styles.btn,
            { backgroundColor: accentColor, opacity: pressed ? 0.88 : 1 },
          ]}
        >
          <Text style={styles.btnText}>Start breath pacer</Text>
        </Pressable>
      ) : phase === 'done' ? (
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
        <Pressable onPress={onComplete} style={styles.quietSkip}>
          <Text style={[styles.quietSkipText, { color: colors.inkMuted }]}>
            End practice early
          </Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: SPACING.xl,
  },
  instruction: {
    fontFamily: FONTS.sansRegular,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
  orbStage: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
  },
  outerRing: {
    width: 210,
    height: 210,
    borderRadius: 105,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orb: {
    position: 'absolute',
    width: 196,
    height: 196,
    borderRadius: 98,
    borderWidth: 1.5,
  },
  centerOverlay: {
    alignItems: 'center',
    gap: 4,
  },
  phaseText: {
    fontFamily: FONTS.serifMedium,
    fontSize: 28,
  },
  counterText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 13,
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
  quietSkip: {
    paddingVertical: 8,
  },
  quietSkipText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 13.5,
  },
});
