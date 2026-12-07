import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { PaperScreen } from '../src/components/ui/PaperScreen';
import { TraditionCard } from '../src/components/ui/TraditionCard';
import { TRADITIONS, getRandomTradition } from '../src/content';
import { useAppTheme } from '../src/theme/ThemeContext';
import { FONTS, RADII, SPACING } from '../src/theme/tokens';
import { haptics } from '../src/utils/haptics';

function getGreeting(): string {
  const hour = new Date().getHours();
  const day = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  if (hour < 12) return `${day} Morning`;
  if (hour < 17) return `${day} Afternoon`;
  return `${day} Evening`;
}

export default function HomeScreen() {
  const { colors, prefs } = useAppTheme();

  const openTradition = (traditionId: string) => {
    router.push(`/session/${traditionId}`);
  };

  const handleChooseForMe = () => {
    haptics.light();
    const chosen = getRandomTradition(prefs.lastTraditionId);
    openTradition(chosen.id);
  };

  return (
    <PaperScreen>
      <View style={styles.topBar}>
        <Text style={[styles.brand, { color: colors.inkMuted }]}>STILLPOINT</Text>
        <View style={styles.topActions}>
          {prefs.logEnabled ? (
            <Pressable
              onPress={() => {
                haptics.selection();
                router.push('/log');
              }}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Open local reflection log"
              style={styles.iconBtn}
            >
              <Ionicons name="book-outline" size={21} color={colors.inkSecondary} />
            </Pressable>
          ) : null}
          <Pressable
            onPress={() => {
              haptics.selection();
              router.push('/settings');
            }}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Open settings"
            style={styles.iconBtn}
          >
            <Ionicons name="options-outline" size={22} color={colors.inkSecondary} />
          </Pressable>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <Text style={[styles.dateLabel, { color: colors.inkSecondary }]}>
            {getGreeting()}
          </Text>
          <Text style={[styles.headline, { color: colors.inkPrimary }]}>
            Choose a lens for a quiet minute.
          </Text>
        </View>

        <View style={styles.cards}>
          {TRADITIONS.map((tradition) => (
            <TraditionCard
              key={tradition.id}
              tradition={tradition}
              isRecent={prefs.lastTraditionId === tradition.id}
              onPress={() => openTradition(tradition.id)}
            />
          ))}
        </View>

        <Pressable
          onPress={handleChooseForMe}
          style={({ pressed }) => [
            styles.surpriseBtn,
            {
              borderColor: colors.borderStrong,
              backgroundColor: pressed ? colors.overlay : 'transparent',
            },
          ]}
        >
          <Ionicons name="sparkles-outline" size={16} color={colors.inkSecondary} />
          <Text style={[styles.surpriseText, { color: colors.inkSecondary }]}>
            Choose for me
          </Text>
        </Pressable>

        <Text style={[styles.privacyNote, { color: colors.inkMuted }]}>
          {prefs.logEnabled
            ? 'Offline · Only final reflections are saved locally on this device.'
            : 'Offline & ephemeral · Nothing you tap or write is stored.'}
        </Text>
      </ScrollView>
    </PaperScreen>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.md,
  },
  brand: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12,
    letterSpacing: 2.2,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  iconBtn: {
    padding: 4,
  },
  scrollContent: {
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xxl,
    gap: SPACING.xl,
  },
  hero: {
    gap: SPACING.xs,
  },
  dateLabel: {
    fontFamily: FONTS.sansMedium,
    fontSize: 13.5,
  },
  headline: {
    fontFamily: FONTS.serifRegular,
    fontSize: 34,
    lineHeight: 42,
    letterSpacing: -0.4,
  },
  cards: {
    gap: SPACING.sm + 2,
  },
  surpriseBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: RADII.pill,
    paddingVertical: 13,
  },
  surpriseText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 14.5,
  },
  privacyNote: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12.5,
    textAlign: 'center',
    lineHeight: 18,
  },
});
