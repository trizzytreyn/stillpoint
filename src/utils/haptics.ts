import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

export const haptics = {
  selection: () => {
    if (Platform.OS === 'web') return;
    void Haptics.selectionAsync();
  },
  light: () => {
    if (Platform.OS === 'web') return;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  },
  medium: () => {
    if (Platform.OS === 'web') return;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  },
  success: () => {
    if (Platform.OS === 'web') return;
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  },
};
