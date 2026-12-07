import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useAppTheme } from '../../theme/ThemeContext';
import { FONTS, RADII, SPACING } from '../../theme/tokens';
import type { QuestionNode } from '../../engine/types';
import { haptics } from '../../utils/haptics';

interface EphemeralNoteCardProps {
  node: QuestionNode;
  accentColor: string;
  onAnswer: (noteText: string) => void;
}

export function EphemeralNoteCard({
  node,
  accentColor,
  onAnswer,
}: EphemeralNoteCardProps) {
  const { colors } = useAppTheme();
  const [text, setText] = useState('');

  const submit = (value: string) => {
    haptics.light();
    onAnswer(value.trim());
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <TextInput
        value={text}
        onChangeText={setText}
        placeholder={node.placeholder ?? 'Write a single line...'}
        placeholderTextColor={colors.inkMuted}
        maxLength={140}
        returnKeyType="done"
        onSubmitEditing={() => submit(text)}
        style={[
          styles.input,
          {
            backgroundColor: colors.surface,
            borderColor: colors.borderStrong,
            color: colors.inkPrimary,
          },
        ]}
      />

      <View style={styles.actions}>
        <Pressable
          onPress={() => submit(text)}
          style={({ pressed }) => [
            styles.primaryBtn,
            { backgroundColor: accentColor, opacity: pressed ? 0.88 : 1 },
          ]}
        >
          <Text style={styles.primaryText}>
            {text.trim().length > 0 ? 'Continue to reflection' : 'Skip & see reflection'}
          </Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: SPACING.lg,
  },
  input: {
    borderWidth: 1,
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    fontFamily: FONTS.sansRegular,
    fontSize: 16,
  },
  actions: {
    gap: SPACING.sm,
  },
  primaryBtn: {
    borderRadius: RADII.pill,
    paddingVertical: 15,
    alignItems: 'center',
  },
  primaryText: {
    color: '#FFFFFF',
    fontFamily: FONTS.sansSemiBold,
    fontSize: 15,
  },
});
