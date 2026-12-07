import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '../../theme/ThemeContext';
import { FONTS, RADII, SPACING } from '../../theme/tokens';
import type { MicroPracticeConfig } from '../../engine/types';
import { haptics } from '../../utils/haptics';

interface ControlSortProps {
  config: MicroPracticeConfig;
  accentColor: string;
  ephemeralNote?: string;
  onComplete: () => void;
}

export function ControlSort({
  config,
  accentColor,
  ephemeralNote,
  onComplete,
}: ControlSortProps) {
  const { colors } = useAppTheme();
  const items = useMemo(() => {
    const base = config.items ?? [
      'How others react today',
      'My own next deliberate action',
      'Whether outcomes arrive on schedule',
    ];
    return ephemeralNote ? [ephemeralNote, ...base.slice(0, 3)] : base;
  }, [config.items, ephemeralNote]);

  const [index, setIndex] = useState(0);
  const [within, setWithin] = useState<string[]>([]);
  const [beyond, setBeyond] = useState<string[]>([]);

  const isDone = index >= items.length;
  const currentItem = items[index];

  const sortCurrent = (bucket: 'within' | 'beyond') => {
    if (!currentItem) return;
    if (bucket === 'within') {
      haptics.medium();
      setWithin((prev) => [...prev, currentItem]);
    } else {
      haptics.light();
      setBeyond((prev) => [...prev, currentItem]);
    }
    const nextIdx = index + 1;
    setIndex(nextIdx);
    if (nextIdx >= items.length) {
      haptics.success();
    }
  };

  if (isDone) {
    return (
      <View style={styles.container}>
        <Text style={[styles.summaryHeading, { color: colors.inkPrimary }]}>
          Sorted cleanly.
        </Text>
        <View style={[styles.summaryCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.bucketLabel, { color: accentColor }]}>
            YOURS TO ACT ON ({within.length})
          </Text>
          {within.length === 0 ? (
            <Text style={[styles.summaryEmpty, { color: colors.inkMuted }]}>
              Nothing demanded your grip right now.
            </Text>
          ) : (
            within.map((item, i) => (
              <Text key={`${item}-${i}`} style={[styles.summaryItem, { color: colors.inkPrimary }]}>
                • {item}
              </Text>
            ))
          )}
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <Text style={[styles.bucketLabel, { color: colors.inkMuted }]}>
            RELEASED ({beyond.length})
          </Text>
          {beyond.length === 0 ? (
            <Text style={[styles.summaryEmpty, { color: colors.inkMuted }]}>
              None set aside.
            </Text>
          ) : (
            beyond.map((item, i) => (
              <Text key={`${item}-${i}`} style={[styles.summaryItemMuted, { color: colors.inkSecondary }]}>
                • {item}
              </Text>
            ))
          )}
        </View>

        <Pressable
          onPress={onComplete}
          style={({ pressed }) => [
            styles.doneBtn,
            { backgroundColor: accentColor, opacity: pressed ? 0.88 : 1 },
          ]}
        >
          <Text style={styles.doneBtnText}>Done</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={[styles.instruction, { color: colors.inkSecondary }]}>
        {config.instruction}
      </Text>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.borderStrong }]}>
        <Text style={[styles.cardStep, { color: colors.inkMuted }]}>
          {index + 1} of {items.length}
        </Text>
        <Text style={[styles.cardPrompt, { color: colors.inkPrimary }]}>
          {currentItem}
        </Text>
      </View>

      <View style={styles.actionsRow}>
        <Pressable
          onPress={() => sortCurrent('beyond')}
          style={({ pressed }) => [
            styles.choiceBtn,
            {
              backgroundColor: colors.surface,
              borderColor: colors.borderStrong,
              opacity: pressed ? 0.85 : 1,
            },
          ]}
        >
          <Text style={[styles.choiceTitle, { color: colors.inkPrimary }]}>
            Beyond my control
          </Text>
          <Text style={[styles.choiceSub, { color: colors.inkMuted }]}>
            Set down
          </Text>
        </Pressable>

        <Pressable
          onPress={() => sortCurrent('within')}
          style={({ pressed }) => [
            styles.choiceBtn,
            {
              backgroundColor: accentColor,
              borderColor: accentColor,
              opacity: pressed ? 0.88 : 1,
            },
          ]}
        >
          <Text style={[styles.choiceTitle, { color: '#FFFFFF' }]}>
            Within my control
          </Text>
          <Text style={[styles.choiceSub, { color: 'rgba(255,255,255,0.82)' }]}>
            Keep & act
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: SPACING.lg,
  },
  instruction: {
    fontFamily: FONTS.sansRegular,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
  card: {
    borderWidth: 1,
    borderRadius: RADII.lg,
    paddingVertical: SPACING.xl + 6,
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
    gap: SPACING.sm,
  },
  cardStep: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  cardPrompt: {
    fontFamily: FONTS.serifMedium,
    fontSize: 23,
    lineHeight: 31,
    textAlign: 'center',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  choiceBtn: {
    flex: 1,
    borderWidth: 1,
    borderRadius: RADII.md,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.sm,
    alignItems: 'center',
    gap: 2,
  },
  choiceTitle: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13.5,
    textAlign: 'center',
  },
  choiceSub: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
  },
  summaryHeading: {
    fontFamily: FONTS.serifMedium,
    fontSize: 26,
    textAlign: 'center',
  },
  summaryCard: {
    borderWidth: 1,
    borderRadius: RADII.md,
    padding: SPACING.md,
    gap: 8,
  },
  bucketLabel: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 11,
    letterSpacing: 0.8,
  },
  summaryItem: {
    fontFamily: FONTS.sansMedium,
    fontSize: 14.5,
    lineHeight: 20,
  },
  summaryItemMuted: {
    fontFamily: FONTS.sansRegular,
    fontSize: 14,
    lineHeight: 20,
  },
  summaryEmpty: {
    fontFamily: FONTS.sansRegular,
    fontSize: 13.5,
  },
  divider: {
    height: 1,
    marginVertical: 6,
  },
  doneBtn: {
    borderRadius: RADII.pill,
    paddingVertical: 15,
    alignItems: 'center',
  },
  doneBtnText: {
    color: '#FFFFFF',
    fontFamily: FONTS.sansSemiBold,
    fontSize: 15,
  },
});
