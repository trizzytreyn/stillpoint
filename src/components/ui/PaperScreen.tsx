import React from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppTheme } from '../../theme/ThemeContext';
import { SPACING } from '../../theme/tokens';

interface PaperScreenProps {
  children: React.ReactNode;
  style?: ViewStyle;
  noPadding?: boolean;
}

export function PaperScreen({ children, style, noPadding }: PaperScreenProps) {
  const { colors } = useAppTheme();

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.background }]}
      edges={['top', 'bottom']}
    >
      <View style={[styles.inner, !noPadding && styles.padded, style]}>
        {children}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  inner: {
    flex: 1,
  },
  padded: {
    paddingHorizontal: SPACING.lg,
  },
});
