import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '../../theme/ThemeContext';
import { FONTS, RADII, SPACING } from '../../theme/tokens';
import type { TraditionPack } from '../../engine/types';
import { haptics } from '../../utils/haptics';

interface TraditionCardProps {
  tradition: TraditionPack;
  isRecent?: boolean;
  onPress: () => void;
}

export function TraditionCard({ tradition, isRecent, onPress }: TraditionCardProps) {
  const { colors, isDark } = useAppTheme();
  const accent = isDark ? tradition.accentDark : tradition.accentLight;

  return (
    <Pressable
      onPress={() => {
        haptics.light();
        onPress();
      }}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: pressed ? accent : colors.border,
          transform: [{ scale: pressed ? 0.985 : 1 }],
        },
      ]}
      accessibilityRole="button"
      accessibilityLabel={`Begin ${tradition.name} check-in`}
    >
      <View style={[styles.accentBar, { backgroundColor: accent }]} />
      <View style={styles.content}>
        <View style={styles.headerRow}>
          <Text style={[styles.title, { color: colors.inkPrimary }]}>
            {tradition.name}
          </Text>
          {isRecent && (
            <View style={[styles.badge, { borderColor: colors.borderStrong }]}>
              <Text style={[styles.badgeText, { color: colors.inkSecondary }]}>
                Recent
              </Text>
            </View>
          )}
        </View>
        <Text style={[styles.tagline, { color: colors.inkSecondary }]}>
          {tradition.tagline}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.inkMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADII.md,
    paddingVertical: SPACING.md + 2,
    paddingHorizontal: SPACING.md,
    gap: SPACING.md,
  },
  accentBar: {
    width: 3.5,
    height: 36,
    borderRadius: 2,
  },
  content: {
    flex: 1,
    gap: 4,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  title: {
    fontFamily: FONTS.serifMedium,
    fontSize: 22,
    letterSpacing: -0.2,
  },
  badge: {
    borderWidth: 1,
    borderRadius: RADII.pill,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 11,
  },
  tagline: {
    fontFamily: FONTS.sansRegular,
    fontSize: 14,
    lineHeight: 20,
  },
});
