import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn } from 'react-native-reanimated';
import { PaperScreen } from '../../src/components/ui/PaperScreen';
import { PracticeRunner } from '../../src/components/practices/PracticeRunner';
import { useSession } from '../../src/engine/SessionContext';
import { appendReflectionLog } from '../../src/storage/reflectionLog';
import { useAppTheme } from '../../src/theme/ThemeContext';
import { FONTS, RADII, SPACING } from '../../src/theme/tokens';
import { haptics } from '../../src/utils/haptics';

export default function ReflectionScreen() {
  const { colors, isDark, prefs } = useAppTheme();
  const { completed, clearSession } = useSession();
  const [inPractice, setInPractice] = useState(false);
  const [practiceCompleted, setPracticeCompleted] = useState(false);

  if (!completed) {
    return (
      <PaperScreen style={styles.emptyWrap}>
        <Pressable onPress={() => router.replace('/')}>
          <Text style={[styles.emptyLink, { color: colors.inkSecondary }]}>
            Return home
          </Text>
        </Pressable>
      </PaperScreen>
    );
  }

  const { tradition, outcome, ephemeralNote } = completed;
  const accent = isDark ? tradition.accentDark : tradition.accentLight;

  const handleFinish = async () => {
    haptics.light();
    if (prefs.logEnabled) {
      await appendReflectionLog({
        traditionId: tradition.id,
        traditionName: tradition.name,
        title: outcome.title,
        body: outcome.body,
      });
    }
    clearSession();
    router.replace('/');
  };

  return (
    <PaperScreen>
      <View style={styles.topBar}>
        <Text style={[styles.traditionTag, { color: accent }]}>
          {tradition.name.toUpperCase()} · {inPractice ? outcome.practice.title.toUpperCase() : 'REFLECTION'}
        </Text>
        {inPractice ? (
          <Pressable
            onPress={() => {
              haptics.selection();
              setInPractice(false);
            }}
            hitSlop={10}
          >
            <Ionicons name="close" size={22} color={colors.inkSecondary} />
          </Pressable>
        ) : null}
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {inPractice ? (
          <Animated.View entering={FadeIn.duration(260)} style={styles.practiceWrap}>
            <PracticeRunner
              config={outcome.practice}
              accentColor={accent}
              ephemeralNote={ephemeralNote}
              onComplete={() => {
                setPracticeCompleted(true);
                setInPractice(false);
              }}
            />
          </Animated.View>
        ) : (
          <Animated.View entering={FadeIn.duration(300)} style={styles.reflectionWrap}>
            <Text style={[styles.title, { color: colors.inkPrimary }]}>
              {outcome.title}
            </Text>

            <Text style={[styles.body, { color: colors.inkPrimary }]}>
              {outcome.body}
            </Text>

            <View
              style={[
                styles.quoteBox,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <View style={[styles.quoteAccent, { backgroundColor: accent }]} />
              <View style={styles.quoteInner}>
                <Text style={[styles.quoteText, { color: colors.inkPrimary }]}>
                  “{outcome.quote.text}”
                </Text>
                <Text style={[styles.quoteAttr, { color: colors.inkSecondary }]}>
                  — {outcome.quote.attribution}
                </Text>
              </View>
            </View>

            <View style={styles.actions}>
              {!practiceCompleted ? (
                <Pressable
                  onPress={() => {
                    haptics.light();
                    setInPractice(true);
                  }}
                  style={({ pressed }) => [
                    styles.primaryBtn,
                    { backgroundColor: accent, opacity: pressed ? 0.88 : 1 },
                  ]}
                >
                  <Text style={styles.primaryBtnText}>
                    Begin {outcome.practice.durationSeconds}s Practice · {outcome.practice.title}
                  </Text>
                </Pressable>
              ) : (
                <View
                  style={[
                    styles.completedPill,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                  ]}
                >
                  <Ionicons name="checkmark-circle" size={18} color={accent} />
                  <Text style={[styles.completedText, { color: colors.inkSecondary }]}>
                    Practice complete
                  </Text>
                </View>
              )}

              <Pressable
                onPress={() => void handleFinish()}
                style={({ pressed }) => [
                  styles.secondaryBtn,
                  {
                    borderColor: colors.borderStrong,
                    backgroundColor: pressed ? colors.overlay : 'transparent',
                  },
                ]}
              >
                <Text style={[styles.secondaryBtnText, { color: colors.inkPrimary }]}>
                  {prefs.logEnabled ? 'Save Reflection & Finish' : 'Finish & Clear Session'}
                </Text>
              </Pressable>
            </View>
          </Animated.View>
        )}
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
  traditionTag: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 11.5,
    letterSpacing: 1.6,
  },
  scrollContent: {
    flexGrow: 1,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  reflectionWrap: {
    gap: SPACING.lg,
  },
  practiceWrap: {
    paddingTop: SPACING.md,
  },
  title: {
    fontFamily: FONTS.serifMedium,
    fontSize: 32,
    lineHeight: 40,
    letterSpacing: -0.3,
  },
  body: {
    fontFamily: FONTS.sansRegular,
    fontSize: 16.5,
    lineHeight: 26,
  },
  quoteBox: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: RADII.md,
    padding: SPACING.md,
    gap: SPACING.md,
  },
  quoteAccent: {
    width: 3,
    borderRadius: 2,
  },
  quoteInner: {
    flex: 1,
    gap: SPACING.xs,
  },
  quoteText: {
    fontFamily: FONTS.serifItalic,
    fontSize: 18,
    lineHeight: 26,
  },
  quoteAttr: {
    fontFamily: FONTS.sansMedium,
    fontSize: 13,
  },
  actions: {
    paddingTop: SPACING.sm,
    gap: SPACING.sm,
  },
  primaryBtn: {
    borderRadius: RADII.pill,
    paddingVertical: 15,
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontFamily: FONTS.sansSemiBold,
    fontSize: 14.5,
  },
  secondaryBtn: {
    borderWidth: 1,
    borderRadius: RADII.pill,
    paddingVertical: 14,
    alignItems: 'center',
  },
  secondaryBtnText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 14.5,
  },
  completedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: RADII.pill,
    paddingVertical: 12,
  },
  completedText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 14,
  },
  emptyWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyLink: {
    fontFamily: FONTS.sansMedium,
    fontSize: 15,
  },
});
