export type ThemeMode = 'system' | 'light' | 'dark';

export interface ColorPalette {
  mode: 'light' | 'dark';
  background: string;
  surface: string;
  surfaceElevated: string;
  border: string;
  borderStrong: string;
  inkPrimary: string;
  inkSecondary: string;
  inkMuted: string;
  danger: string;
  dangerSurface: string;
  overlay: string;
}

export const LIGHT_PALETTE: ColorPalette = {
  mode: 'light',
  background: '#F6F2EA',
  surface: '#FBF9F5',
  surfaceElevated: '#FFFFFF',
  border: '#E5DED2',
  borderStrong: '#D3C9B8',
  inkPrimary: '#1E1D1B',
  inkSecondary: '#635E56',
  inkMuted: '#8F897F',
  danger: '#A63D33',
  dangerSurface: '#F7E7E5',
  overlay: 'rgba(30, 29, 27, 0.06)',
};

export const DARK_PALETTE: ColorPalette = {
  mode: 'dark',
  background: '#121211',
  surface: '#1B1B19',
  surfaceElevated: '#232320',
  border: '#2C2B28',
  borderStrong: '#3E3C37',
  inkPrimary: '#EFECE6',
  inkSecondary: '#A8A39A',
  inkMuted: '#736F67',
  danger: '#D46B62',
  dangerSurface: '#2C1D1B',
  overlay: 'rgba(239, 236, 230, 0.08)',
};

export const FONTS = {
  serifRegular: 'Newsreader_400Regular',
  serifMedium: 'Newsreader_500Medium',
  serifItalic: 'Newsreader_400Regular_Italic',
  sansRegular: 'PlusJakartaSans_400Regular',
  sansMedium: 'PlusJakartaSans_500Medium',
  sansSemiBold: 'PlusJakartaSans_600SemiBold',
} as const;

export const SPACING = {
  xs: 6,
  sm: 12,
  md: 18,
  lg: 24,
  xl: 32,
  xxl: 44,
} as const;

export const RADII = {
  sm: 10,
  md: 16,
  lg: 22,
  pill: 999,
} as const;
