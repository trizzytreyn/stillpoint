import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '../../theme/ThemeContext';
import { FONTS, RADII, SPACING } from '../../theme/tokens';
import type { QuestionNode } from '../../engine/types';
import { haptics } from '../../utils/haptics';

interface ScaleCardProps {
  node: QuestionNode;
  accentColor: string;
  onAnswer: (value: number) => void;
}

const STEPS = [1, 2, 3, 4, 5] as const;

export function ScaleCard({ node, accentColor, onAnswer }: ScaleCardProps) {
  const { colors } = useAppTheme();
  const [value, setValue] = useState<number>(3);
  const scale = node.scale;

  if (!scale) return null;

  return (
    <View style={styles.container}>
      <View style={[styles.panel, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.dotsRow}>
          {STEPS.map((step) => {
            const active = step === value;
            const filled = step <= value;
            return (
              <Pressable
                key={step}
                onPress={() => {
                  setValue(step);
                  haptics.selection();
                }}
                style={styles.dotHit}
                accessibilityRole="adjustable"
                accessibilityLabel={`Level ${step} of 5`}
              >
                <View
                  style={[
                    styles.dot,
                    {
                      borderColor: filled ? accentColor : colors.borderStrong,
                      backgroundColor: active
                        ? accentColor
                        : filled
                        ? `${accentColor}33`
                        : 'transparent',
                      transform: [{ scale: active ? 1.18 : 1 }],
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.dotNumber,
                      { color: active ? '#FFFFFF' : colors.inkSecondary },
                    ]}
                  >
                    {step}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.labelsRow}>
          <Text style={[styles.endpoint, { color: colors.inkSecondary }]}>
            {scale.minLabel}
          </Text>
          <Text style={[styles.endpoint, styles.endpointRight, { color: colors.inkSecondary }]}>
            {scale.maxLabel}
          </Text>
        </View>
      </View>

      <Pressable
        onPress={() => {
          haptics.light();
          onAnswer(value);
        }}
        style={({ pressed }) => [
          styles.continueBtn,
          {
            backgroundColor: accentColor,
            opacity: pressed ? 0.88 : 1,
          },
        ]}
      >
        <Text style={styles.continueText}>Continue</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: SPACING.lg,
  },
  panel: {
    borderWidth: 1,
    borderRadius: RADII.md,
    paddingVertical: SPACING.xl,
    paddingHorizontal: SPACING.md,
    gap: SPACING.lg,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dotHit: {
    padding: 6,
  },
  dot: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotNumber: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 15,
  },
  labelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  endpoint: {
    fontFamily: FONTS.sansRegular,
    fontSize: 13,
    flex: 1,
  },
  endpointRight: {
    textAlign: 'right',
  },
  continueBtn: {
    borderRadius: RADII.pill,
    paddingVertical: 15,
    alignItems: 'center',
  },
  continueText: {
    color: '#FFFFFF',
    fontFamily: FONTS.sansSemiBold,
    fontSize: 15,
  },
});
