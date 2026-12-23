import Ionicons from '@expo/vector-icons/Ionicons';
import { useState, type ComponentRef, type Ref } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { colors, radius, spacing, typography } from '@/theme';

type TextFieldProps = Omit<TextInputProps, 'style'> & {
  label: string;
  error?: string;
  ref?: Ref<ComponentRef<typeof TextInput>>;
};

/** Labelled input. With `secureTextEntry` it also offers a button to reveal the text. */
export function TextField({
  label,
  error,
  secureTextEntry = false,
  onFocus,
  onBlur,
  ref,
  ...inputProps
}: TextFieldProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [isRevealed, setIsRevealed] = useState(false);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View
        style={[styles.field, isFocused && styles.fieldFocused, !!error && styles.fieldInvalid]}
      >
        <TextInput
          {...inputProps}
          ref={ref}
          accessibilityLabel={label}
          accessibilityHint={error}
          placeholderTextColor={colors.textMuted}
          secureTextEntry={secureTextEntry && !isRevealed}
          onFocus={(event) => {
            setIsFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setIsFocused(false);
            onBlur?.(event);
          }}
          style={styles.input}
        />
        {secureTextEntry && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isRevealed ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            hitSlop={spacing.sm}
            onPress={() => setIsRevealed((current) => !current)}
            style={styles.reveal}
          >
            <Ionicons
              name={isRevealed ? 'eye-off-outline' : 'eye-outline'}
              size={22}
              color={colors.textMuted}
            />
          </Pressable>
        )}
      </View>
      {error && (
        <Animated.Text
          entering={FadeIn.duration(200)}
          accessibilityLiveRegion="polite"
          style={styles.error}
        >
          {error}
        </Animated.Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.xs },
  label: { ...typography.caption, fontWeight: '600', color: colors.text },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 52,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  fieldFocused: { borderColor: colors.primary },
  fieldInvalid: { borderColor: colors.danger },
  input: {
    ...typography.body,
    flex: 1,
    alignSelf: 'stretch',
    paddingHorizontal: spacing.md,
    color: colors.text,
  },
  reveal: { paddingHorizontal: spacing.md },
  error: { ...typography.caption, color: colors.danger },
});
