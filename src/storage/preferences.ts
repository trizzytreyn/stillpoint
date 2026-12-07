import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ThemeMode } from '../theme/tokens';

const PREFS_KEY = 'stillpoint:prefs';

export interface UserPreferences {
  themeMode: ThemeMode;
  reminderEnabled: boolean;
  reminderHour: number;
  reminderMinute: number;
  logEnabled: boolean;
  lastTraditionId?: string;
}

export const DEFAULT_PREFERENCES: UserPreferences = {
  themeMode: 'system',
  reminderEnabled: false,
  reminderHour: 8,
  reminderMinute: 30,
  logEnabled: false,
};

export async function loadPreferences(): Promise<UserPreferences> {
  try {
    const raw = await AsyncStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    return { ...DEFAULT_PREFERENCES, ...parsed };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export async function savePreferences(
  patch: Partial<UserPreferences>
): Promise<UserPreferences> {
  const current = await loadPreferences();
  const next: UserPreferences = { ...current, ...patch };
  await AsyncStorage.setItem(PREFS_KEY, JSON.stringify(next));
  return next;
}
