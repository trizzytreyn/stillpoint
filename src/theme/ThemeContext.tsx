import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useColorScheme } from 'react-native';
import {
  ColorPalette,
  DARK_PALETTE,
  LIGHT_PALETTE,
  ThemeMode,
} from './tokens';
import {
  DEFAULT_PREFERENCES,
  UserPreferences,
  loadPreferences,
  savePreferences,
} from '../storage/preferences';

interface AppContextValue {
  colors: ColorPalette;
  isDark: boolean;
  prefs: UserPreferences;
  prefsLoaded: boolean;
  updatePrefs: (patch: Partial<UserPreferences>) => Promise<UserPreferences>;
  setThemeMode: (mode: ThemeMode) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [prefs, setPrefs] = useState<UserPreferences>(DEFAULT_PREFERENCES);
  const [prefsLoaded, setPrefsLoaded] = useState(false);

  useEffect(() => {
    let mounted = true;
    loadPreferences().then((loaded) => {
      if (mounted) {
        setPrefs(loaded);
        setPrefsLoaded(true);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const updatePrefs = useCallback(async (patch: Partial<UserPreferences>) => {
    const next = await savePreferences(patch);
    setPrefs(next);
    return next;
  }, []);

  const setThemeMode = useCallback(
    async (mode: ThemeMode) => {
      await updatePrefs({ themeMode: mode });
    },
    [updatePrefs]
  );

  const isDark =
    prefs.themeMode === 'dark' ||
    (prefs.themeMode === 'system' && systemScheme === 'dark');

  const colors = isDark ? DARK_PALETTE : LIGHT_PALETTE;

  return (
    <AppContext.Provider
      value={{
        colors,
        isDark,
        prefs,
        prefsLoaded,
        updatePrefs,
        setThemeMode,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppTheme(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppTheme must be used within AppProvider');
  }
  return ctx;
}
