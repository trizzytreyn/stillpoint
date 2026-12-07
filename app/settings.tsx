import React, { useEffect, useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { PaperScreen } from '../src/components/ui/PaperScreen';
import { useAppTheme } from '../src/theme/ThemeContext';
import { FONTS, RADII, SPACING, type ThemeMode } from '../src/theme/tokens';
import {
  cancelDailyReminder,
  formatReminderTime,
  scheduleDailyReminder,
} from '../src/storage/notifications';
import { loadReflectionLog, wipeReflectionLog } from '../src/storage/reflectionLog';
import { haptics } from '../src/utils/haptics';

const THEME_OPTIONS: { value: ThemeMode; label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Paper' },
  { value: 'dark', label: 'Obsidian' },
];

export default function SettingsScreen() {
  const { colors, prefs, updatePrefs, setThemeMode } = useAppTheme();
  const [logCount, setLogCount] = useState(0);

  useEffect(() => {
    loadReflectionLog().then((entries) => setLogCount(entries.length));
  }, []);

  const handleToggleReminder = async (enabled: boolean) => {
    haptics.selection();
    if (enabled) {
      if (Platform.OS === 'web') {
        Alert.alert('Mobile only', 'Daily reminders are available on iOS and Android.');
        return;
      }
      const scheduled = await scheduleDailyReminder(
        prefs.reminderHour,
        prefs.reminderMinute
      );
      if (!scheduled) {
        Alert.alert(
          'Notifications disabled',
          'Enable notifications in your device settings to receive a daily reminder.'
        );
        return;
      }
      await updatePrefs({ reminderEnabled: true });
    } else {
      await cancelDailyReminder();
      await updatePrefs({ reminderEnabled: false });
    }
  };

  const adjustReminderMinutes = async (deltaMinutes: number) => {
    haptics.selection();
    const total = (prefs.reminderHour * 60 + prefs.reminderMinute + deltaMinutes + 1440) % 1440;
    const hour = Math.floor(total / 60);
    const minute = total % 60;
    await updatePrefs({ reminderHour: hour, reminderMinute: minute });
    if (prefs.reminderEnabled) {
      await scheduleDailyReminder(hour, minute);
    }
  };

  const handleToggleLog = async (enabled: boolean) => {
    haptics.selection();
    await updatePrefs({ logEnabled: enabled });
  };

  const handleWipeLog = () => {
    haptics.medium();
    Alert.alert(
      'Wipe local reflection log?',
      'This permanently deletes all saved reflections on this device.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Wipe all',
          style: 'destructive',
          onPress: async () => {
            await wipeReflectionLog();
            setLogCount(0);
            haptics.success();
          },
        },
      ]
    );
  };

  return (
    <PaperScreen>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.inkPrimary }]}>
          Settings
        </Text>
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Ionicons name="close" size={23} color={colors.inkSecondary} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Daily Reminder */}
        <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={[styles.rowTitle, { color: colors.inkPrimary }]}>
                Daily reminder
              </Text>
              <Text style={[styles.rowSub, { color: colors.inkSecondary }]}>
                One quiet local notification each day.
              </Text>
            </View>
            <Switch
              value={prefs.reminderEnabled}
              onValueChange={(v) => void handleToggleReminder(v)}
            />
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={styles.timeRow}>
            <Text style={[styles.timeLabel, { color: colors.inkSecondary }]}>
              Reminder time
            </Text>
            <View style={styles.timeControls}>
              <Pressable
                onPress={() => void adjustReminderMinutes(-30)}
                style={[styles.stepBtn, { borderColor: colors.borderStrong }]}
              >
                <Ionicons name="remove" size={16} color={colors.inkPrimary} />
              </Pressable>
              <Text style={[styles.timeValue, { color: colors.inkPrimary }]}>
                {formatReminderTime(prefs.reminderHour, prefs.reminderMinute)}
              </Text>
              <Pressable
                onPress={() => void adjustReminderMinutes(30)}
                style={[styles.stepBtn, { borderColor: colors.borderStrong }]}
              >
                <Ionicons name="add" size={16} color={colors.inkPrimary} />
              </Pressable>
            </View>
          </View>
        </View>

        {/* Privacy & Local Log */}
        <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={[styles.rowTitle, { color: colors.inkPrimary }]}>
                Local reflection log
              </Text>
              <Text style={[styles.rowSub, { color: colors.inkSecondary }]}>
                Off by default. When on, saves only the date, tradition, and final reflection on this device. Answers and notes are never stored.
              </Text>
            </View>
            <Switch
              value={prefs.logEnabled}
              onValueChange={(v) => void handleToggleLog(v)}
            />
          </View>

          {logCount > 0 ? (
            <>
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
              <Pressable
                onPress={handleWipeLog}
                style={[styles.wipeBtn, { backgroundColor: colors.dangerSurface }]}
              >
                <Text style={[styles.wipeText, { color: colors.danger }]}>
                  Wipe {logCount} saved {logCount === 1 ? 'reflection' : 'reflections'}
                </Text>
              </Pressable>
            </>
          ) : null}
        </View>

        {/* Appearance */}
        <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.rowTitle, { color: colors.inkPrimary }]}>
            Appearance
          </Text>
          <View style={styles.themeRow}>
            {THEME_OPTIONS.map((opt) => {
              const active = prefs.themeMode === opt.value;
              return (
                <Pressable
                  key={opt.value}
                  onPress={() => {
                    haptics.selection();
                    void setThemeMode(opt.value);
                  }}
                  style={[
                    styles.themeChip,
                    {
                      borderColor: active ? colors.inkPrimary : colors.borderStrong,
                      backgroundColor: active ? colors.inkPrimary : 'transparent',
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.themeChipText,
                      { color: active ? colors.background : colors.inkPrimary },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <Text style={[styles.footerNote, { color: colors.inkMuted }]}>
          Stillpoint runs 100% offline. No accounts, no tracking, no cloud sync.
        </Text>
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
  headerTitle: {
    fontFamily: FONTS.serifMedium,
    fontSize: 28,
  },
  content: {
    gap: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  section: {
    borderWidth: 1,
    borderRadius: RADII.md,
    padding: SPACING.md,
    gap: SPACING.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  rowText: {
    flex: 1,
    gap: 4,
  },
  rowTitle: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 15.5,
  },
  rowSub: {
    fontFamily: FONTS.sansRegular,
    fontSize: 13.5,
    lineHeight: 19,
  },
  divider: {
    height: 1,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  timeLabel: {
    fontFamily: FONTS.sansMedium,
    fontSize: 14,
  },
  timeControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  stepBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeValue: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 14.5,
    minWidth: 74,
    textAlign: 'center',
  },
  wipeBtn: {
    borderRadius: RADII.sm,
    paddingVertical: 11,
    alignItems: 'center',
  },
  wipeText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13.5,
  },
  themeRow: {
    flexDirection: 'row',
    gap: SPACING.xs + 2,
  },
  themeChip: {
    flex: 1,
    borderWidth: 1,
    borderRadius: RADII.pill,
    paddingVertical: 10,
    alignItems: 'center',
  },
  themeChipText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 13.5,
  },
  footerNote: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12.5,
    textAlign: 'center',
    paddingTop: SPACING.xs,
  },
});
