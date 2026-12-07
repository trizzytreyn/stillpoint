import AsyncStorage from '@react-native-async-storage/async-storage';

const LOG_KEY = 'stillpoint:log';

export interface ReflectionLogEntry {
  id: string;
  dateISO: string;
  traditionId: string;
  traditionName: string;
  title: string;
  body: string;
}

export async function loadReflectionLog(): Promise<ReflectionLogEntry[]> {
  try {
    const raw = await AsyncStorage.getItem(LOG_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ReflectionLogEntry[]) : [];
  } catch {
    return [];
  }
}

export async function appendReflectionLog(
  entry: Omit<ReflectionLogEntry, 'id' | 'dateISO'>
): Promise<ReflectionLogEntry> {
  const existing = await loadReflectionLog();
  const nextEntry: ReflectionLogEntry = {
    ...entry,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    dateISO: new Date().toISOString(),
  };
  const updated = [nextEntry, ...existing].slice(0, 365);
  await AsyncStorage.setItem(LOG_KEY, JSON.stringify(updated));
  return nextEntry;
}

export async function deleteReflectionLogEntry(id: string): Promise<ReflectionLogEntry[]> {
  const existing = await loadReflectionLog();
  const updated = existing.filter((item) => item.id !== id);
  await AsyncStorage.setItem(LOG_KEY, JSON.stringify(updated));
  return updated;
}

export async function wipeReflectionLog(): Promise<void> {
  await AsyncStorage.removeItem(LOG_KEY);
}
