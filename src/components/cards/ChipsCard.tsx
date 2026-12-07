import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '../../theme/ThemeContext';
import { FONTS, RADII, SPACING } from '../../theme/tokens';
import type { QuestionNode } from '../../engine/types';
import { haptics } from '../../utils/haptics';

interface ChipsCardProps {
  node: QuestionNode;
  accentColor: string;
  onAnswer: (selectedIds: string[]) => void;
}

export function ChipsCard({ node, accentColor, onAnswer }: ChipsCardProps) {
  const { colors } = useAppTheme();
  const [selected, setSelected] = useState<string[]>([]);
  const max = node.maxSelections ?? 3;

  const toggle = (id: string) => {
    haptics.selection();
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= max) return prev;
      return [...prev, id];
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.wrap}>
        {(node.options ?? []).map((option) => {
          const isSelected = selected.includes(option.id);
          return (
            <Pressable
              key={option.id}
              onPress={() => toggle(option.id)}
              style={({ pressed }) => [
                styles.chip,
                {
                  backgroundColor: isSelected ? accentColor : colors.surface,
                  borderColor: isSelected ? accentColor : colors.borderStrong,
                  opacity: pressed ? 0.88 : 1,
                },
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: isSelected ? '#FFFFFF' : colors.inkPrimary },
                ]}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Pressable
        onPress={() => {
          haptics.light();
          onAnswer(selected);
        }}
        style={({ pressed }) => [
          styles.continueBtn,
          {
            backgroundColor: selected.length > 0 ? accentColor : colors.borderStrong,
            opacity: pressed ? 0.88 : 1,
          },
        ]}
      >
        <Text style={styles.continueText}>
          {selected.length > 0 ? 'Continue' : 'Skip'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: SPACING.xl,
  },
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  chip: {
    borderWidth: 1,
    borderRadius: RADII.pill,
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  chipText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 14.5,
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
