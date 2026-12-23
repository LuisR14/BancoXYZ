import { useRef, type ComponentRef } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, Text, View, type TextInput } from 'react-native';
import Animated, {
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { ApiError } from '@/services/api/ApiError';
import { Button } from '@/shared/components/Button';
import { TextField } from '@/shared/components/TextField';
import { colors, radius, spacing, typography } from '@/theme';

import type { LoginRequest } from '../types';

type LoginFormProps = { onSubmit: (credentials: LoginRequest) => Promise<void> };

const EMAIL_PATTERN = /^\s*[^\s@]+@[^\s@]+\.[^\s@]+\s*$/;

const SHAKE_OFFSETS = [-8, 8, -5, 5, 0];

function loginErrorMessage(error: unknown): string {
  const kind = error instanceof ApiError ? error.kind : 'unknown';
  switch (kind) {
    case 'unauthorized':
      return 'Correo o contraseña incorrectos.';
    case 'network':
      return 'No pudimos conectarnos. Revisa tu conexión e inténtalo de nuevo.';
    default:
      return 'No pudimos iniciar sesión. Inténtalo de nuevo.';
  }
}

export function LoginForm({ onSubmit }: LoginFormProps) {
  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginRequest>({ defaultValues: { email: '', password: '' } });

  const offsetX = useSharedValue(0);
  const shakeStyle = useAnimatedStyle(() => ({ transform: [{ translateX: offsetX.value }] }));

  const submit = handleSubmit(async ({ email, password }) => {
    try {
      await onSubmit({ email: email.trim(), password });
    } catch (error) {
      setError('root', { message: loginErrorMessage(error) });
      offsetX.set(withSequence(...SHAKE_OFFSETS.map((x) => withTiming(x, { duration: 60 }))));
    }
  });

  return (
    <Animated.View style={[styles.form, shakeStyle]}>
      <Controller
        control={control}
        name="email"
        rules={{
          required: 'Ingresa tu correo.',
          pattern: { value: EMAIL_PATTERN, message: 'Ingresa un correo válido.' },
        }}
        render={({ field }) => (
          <TextField
            ref={field.ref}
            label="Correo electrónico"
            placeholder="nombre@correo.com"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={errors.email?.message}
            editable={!isSubmitting}
            autoCapitalize="none"
            autoComplete="email"
            autoCorrect={false}
            keyboardType="email-address"
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => passwordRef.current?.focus()}
          />
        )}
      />
      <Controller
        control={control}
        name="password"
        rules={{ required: 'Ingresa tu contraseña.' }}
        render={({ field }) => (
          <TextField
            ref={(input) => {
              field.ref(input);
              passwordRef.current = input;
            }}
            label="Contraseña"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={errors.password?.message}
            editable={!isSubmitting}
            secureTextEntry
            autoCapitalize="none"
            autoComplete="current-password"
            autoCorrect={false}
            returnKeyType="go"
            onSubmitEditing={() => void submit()}
          />
        )}
      />
      {errors.root && (
        <Animated.View entering={FadeIn.duration(200)} style={styles.alert}>
          <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.alertText}>
            {errors.root.message}
          </Text>
        </Animated.View>
      )}
      <View style={styles.action}>
        <Button title="Iniciar sesión" isLoading={isSubmitting} onPress={() => void submit()} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.md },
  alert: {
    padding: spacing.md,
    borderRadius: radius.sm,
    backgroundColor: colors.dangerSurface,
  },
  alertText: { ...typography.caption, color: colors.danger },
  action: { marginTop: spacing.sm },
});
