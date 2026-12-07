import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '../../theme/ThemeContext';
import { FONTS, RADII, SPACING } from '../../theme/tokens';
import type { QuestionNode } from '../../engine/types';
import { haptics } from '../../utils/haptics';

interface SingleChoiceCardProps {
  node: QuestionNode;
  accentColor: string;
  onAnswer: (optionId: string) => void;
}

export function SingleChoiceCard({
  node,
  accentColor,
  onAnswer,
}: SingleChoiceCardProps) {
  const { colors } = useAppTheme();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const handleSelect = (optionId: string) => {
    if (selectedId) return;
    setSelectedId(optionId);
    haptics.light();
    setTimeout(() => {
      onAnswer(optionId);
    }, 180);
  };

  return (
    <View style={styles.list}>
      {(node.options ?? []).map((option) => {
        const isSelected = selectedId === option.id;
        return (
          <Pressable
            key={option.id}
            onPress={() => handleSelect(option.id)}
            style={({ pressed }) => [
              styles.option,
              {
                backgroundColor: isSelected ? colors.surfaceElevated : colors.surface,
                borderColor: isSelected || pressed ? accentColor : colors.border,
                transform: [{ scale: pressed ? 0.988 : 1 }],
              },
            ]}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
          >
            <View style={styles.optionTextWrap}>
              <Text style={[styles.label, { color: colors.inkPrimary }]}>
                {option.label}
              </Text>
              {option.sublabel ? (
                <Text style={[styles.sublabel, { color: colors.inkSecondary }]}>
                  {option.sublabel}
                </Text>
              ) : null}
            </View>
            <View
              style={[
                styles.radio,
                {
                  borderColor: isSelected ? accentColor : colors.borderStrong,
                  backgroundColor: isSelected ? accentColor : 'transparent',
                },
              ]}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: SPACING.sm,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: RADII.md,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md + 2,
    gap: SPACING.md,
  },
  optionTextWrap: {
    flex: 1,
    gap: 3,
  },
  label: {
    fontFamily: FONTS.sansMedium,
    fontSize: 16,
    lineHeight: 22,
  },
  sublabel: {
    fontFamily: FONTS.sansRegular,
    fontSize: 13.5,
    lineHeight: 19,
  },
  radio: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
  },
});
