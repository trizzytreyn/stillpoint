import React, { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { PaperScreen } from '../src/components/ui/PaperScreen';
import {
  type ReflectionLogEntry,
  deleteReflectionLogEntry,
  loadReflectionLog,
} from '../src/storage/reflectionLog';
import { useAppTheme } from '../src/theme/ThemeContext';
import { FONTS, RADII, SPACING } from '../src/theme/tokens';
import { haptics } from '../src/utils/haptics';

function formatEntryDate(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function ReflectionLogScreen() {
  const { colors } = useAppTheme();
  const [entries, setEntries] = useState<ReflectionLogEntry[]>([]);

  useEffect(() => {
    loadReflectionLog().then(setEntries);
  }, []);

  const handleDelete = async (id: string) => {
    haptics.selection();
    const updated = await deleteReflectionLogEntry(id);
    setEntries(updated);
  };

  return (
    <PaperScreen>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.inkPrimary }]}>
          Reflection Log
        </Text>
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Ionicons name="close" size={23} color={colors.inkSecondary} />
        </Pressable>
      </View>

      {entries.length === 0 ? (
        <View style={styles.empty}>
          <Text style={[styles.emptyTitle, { color: colors.inkPrimary }]}>
            No saved reflections yet.
          </Text>
          <Text style={[styles.emptySub, { color: colors.inkSecondary }]}>
            Completed reflections will appear here while local logging is enabled.
          </Text>
        </View>
      ) : (
        <FlatList
          data={entries}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <View
              style={[
                styles.card,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <View style={styles.cardMeta}>
                <Text style={[styles.metaText, { color: colors.inkMuted }]}>
                  {item.traditionName.toUpperCase()} · {formatEntryDate(item.dateISO)}
                </Text>
                <Pressable
                  onPress={() => void handleDelete(item.id)}
                  hitSlop={8}
                  accessibilityLabel="Delete reflection"
                >
                  <Ionicons name="trash-outline" size={16} color={colors.inkMuted} />
                </Pressable>
              </View>
              <Text style={[styles.cardTitle, { color: colors.inkPrimary }]}>
                {item.title}
              </Text>
              <Text style={[styles.cardBody, { color: colors.inkSecondary }]}>
                {item.body}
              </Text>
            </View>
          )}
        />
      )}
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
  headerTitle: {
    fontFamily: FONTS.serifMedium,
    fontSize: 28,
  },
  list: {
    gap: SPACING.sm + 2,
    paddingBottom: SPACING.xxl,
  },
  card: {
    borderWidth: 1,
    borderRadius: RADII.md,
    padding: SPACING.md,
    gap: 6,
  },
  cardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  metaText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 11,
    letterSpacing: 1.2,
  },
  cardTitle: {
    fontFamily: FONTS.serifMedium,
    fontSize: 20,
    lineHeight: 26,
  },
  cardBody: {
    fontFamily: FONTS.sansRegular,
    fontSize: 14.5,
    lineHeight: 21,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.lg,
    gap: SPACING.xs,
  },
  emptyTitle: {
    fontFamily: FONTS.serifMedium,
    fontSize: 22,
  },
  emptySub: {
    fontFamily: FONTS.sansRegular,
    fontSize: 14.5,
    textAlign: 'center',
    lineHeight: 21,
  },
});
