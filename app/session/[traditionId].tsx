import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown, FadeOutUp } from 'react-native-reanimated';
import { PaperScreen } from '../../src/components/ui/PaperScreen';
import { HairlineProgress } from '../../src/components/ui/HairlineProgress';
import { SingleChoiceCard } from '../../src/components/cards/SingleChoiceCard';
import { ScaleCard } from '../../src/components/cards/ScaleCard';
import { ChipsCard } from '../../src/components/cards/ChipsCard';
import { EphemeralNoteCard } from '../../src/components/cards/EphemeralNoteCard';
import { getTraditionById } from '../../src/content';
import { estimateMaxStepsFrom } from '../../src/engine/sessionEngine';
import { useSession } from '../../src/engine/SessionContext';
import type { QuestionAnswer } from '../../src/engine/types';
import { useAppTheme } from '../../src/theme/ThemeContext';
import { FONTS, SPACING } from '../../src/theme/tokens';
import { haptics } from '../../src/utils/haptics';

interface HistoryFrame {
  questionId: string;
  answer: QuestionAnswer;
}

export default function SessionScreen() {
  const { traditionId } = useLocalSearchParams<{ traditionId: string }>();
  const { colors, isDark, updatePrefs } = useAppTheme();
  const { completeSession, extractTagsForAnswer, resolveNextQuestionId } =
    useSession();

  const tradition = useMemo(
    () => getTraditionById(traditionId ?? ''),
    [traditionId]
  );

  const [currentQuestionId, setCurrentQuestionId] = useState<string>(
    tradition?.entryQuestionId ?? ''
  );
  const [history, setHistory] = useState<HistoryFrame[]>([]);

  if (!tradition) {
    return (
      <PaperScreen style={styles.missingWrap}>
        <Text style={[styles.missingText, { color: colors.inkPrimary }]}>
          Tradition not found.
        </Text>
        <Pressable onPress={() => router.replace('/')}>
          <Text style={[styles.missingLink, { color: colors.inkSecondary }]}>
            Return home
          </Text>
        </Pressable>
      </PaperScreen>
    );
  }

  const accent = isDark ? tradition.accentDark : tradition.accentLight;
  const currentNode = tradition.questions[currentQuestionId];
  const remaining = estimateMaxStepsFrom(tradition, currentQuestionId);
  const totalEstimated = Math.max(1, history.length + remaining);
  const progress = (history.length + 1) / totalEstimated;

  const commitAnswer = (partial: Omit<QuestionAnswer, 'questionId' | 'tags'>) => {
    if (!currentNode) return;

    const tags = extractTagsForAnswer(currentNode, {
      questionId: currentNode.id,
      ...partial,
    });

    const fullAnswer: QuestionAnswer = {
      questionId: currentNode.id,
      ...partial,
      tags,
    };

    const nextHistory = [...history, { questionId: currentNode.id, answer: fullAnswer }];
    const nextId = resolveNextQuestionId(currentNode, fullAnswer);

    if (nextId && tradition.questions[nextId]) {
      setHistory(nextHistory);
      setCurrentQuestionId(nextId);
    } else {
      void updatePrefs({ lastTraditionId: tradition.id });
      completeSession(
        tradition,
        nextHistory.map((h) => h.answer)
      );
      router.replace('/session/reflection');
    }
  };

  const handleBack = () => {
    haptics.selection();
    if (history.length === 0) {
      router.back();
      return;
    }
    const previous = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setCurrentQuestionId(previous.questionId);
  };

  if (!currentNode) return null;

  return (
    <PaperScreen>
      <View style={styles.header}>
        <Pressable
          onPress={handleBack}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Previous question"
        >
          <Ionicons name="arrow-back" size={22} color={colors.inkSecondary} />
        </Pressable>

        <Text style={[styles.traditionLabel, { color: accent }]}>
          {tradition.name.toUpperCase()}
        </Text>

        <Pressable
          onPress={() => {
            haptics.selection();
            router.replace('/');
          }}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Close check-in"
        >
          <Ionicons name="close" size={22} color={colors.inkSecondary} />
        </Pressable>
      </View>

      <HairlineProgress progress={progress} accentColor={accent} />

      <ScrollView
        contentContainerStyle={styles.body}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          key={currentNode.id}
          entering={FadeInDown.duration(260)}
          exiting={FadeOutUp.duration(180)}
          style={styles.cardWrap}
        >
          <View style={styles.promptBlock}>
            <Text style={[styles.prompt, { color: colors.inkPrimary }]}>
              {currentNode.prompt}
            </Text>
            {currentNode.subtitle ? (
              <Text style={[styles.subtitle, { color: colors.inkSecondary }]}>
                {currentNode.subtitle}
              </Text>
            ) : null}
          </View>

          {currentNode.type === 'single_choice' ? (
            <SingleChoiceCard
              node={currentNode}
              accentColor={accent}
              onAnswer={(optionId) =>
                commitAnswer({ selectedOptionIds: [optionId] })
              }
            />
          ) : null}

          {currentNode.type === 'scale' ? (
            <ScaleCard
              node={currentNode}
              accentColor={accent}
              onAnswer={(scaleValue) => commitAnswer({ scaleValue })}
            />
          ) : null}

          {currentNode.type === 'chips' ? (
            <ChipsCard
              node={currentNode}
              accentColor={accent}
              onAnswer={(selectedOptionIds) =>
                commitAnswer({ selectedOptionIds })
              }
            />
          ) : null}

          {currentNode.type === 'ephemeral_note' ? (
            <EphemeralNoteCard
              node={currentNode}
              accentColor={accent}
              onAnswer={(noteText) => commitAnswer({ noteText })}
            />
          ) : null}
        </Animated.View>
      </ScrollView>
    </PaperScreen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.md,
  },
  traditionLabel: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 11.5,
    letterSpacing: 1.8,
  },
  body: {
    flexGrow: 1,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.xxl,
  },
  cardWrap: {
    gap: SPACING.xl,
  },
  promptBlock: {
    gap: SPACING.xs + 2,
  },
  prompt: {
    fontFamily: FONTS.serifRegular,
    fontSize: 28,
    lineHeight: 37,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontFamily: FONTS.sansRegular,
    fontSize: 14.5,
    lineHeight: 21,
  },
  missingWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.md,
  },
  missingText: {
    fontFamily: FONTS.serifMedium,
    fontSize: 22,
  },
  missingLink: {
    fontFamily: FONTS.sansMedium,
    fontSize: 15,
  },
});
