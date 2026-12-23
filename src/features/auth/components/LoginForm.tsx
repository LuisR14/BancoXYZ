import { useRef, type ComponentRef } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, View, type TextInput } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { ApiError } from '@/services/api/ApiError';
import { Button } from '@/shared/components/Button';
import { ErrorBanner } from '@/shared/components/ErrorBanner';
import { TextField } from '@/shared/components/TextField';
import { MAX_PASSWORD_LENGTH } from '@/shared/utils/password';
import { isValidEmail, sanitizeEmail } from '@/shared/utils/text';
import { spacing } from '@/theme';

import type { LoginRequest } from '../types';

type LoginFormProps = { onSubmit: (credentials: LoginRequest) => Promise<void> };

const MAX_EMAIL_LENGTH = 254;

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
      await onSubmit({ email, password });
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
          validate: (email) => isValidEmail(email) || 'Ingresa un correo válido.',
        }}
        render={({ field }) => (
          <TextField
            ref={field.ref}
            label="Correo electrónico"
            placeholder="nombre@correo.com"
            value={field.value}
            onChangeText={(text) => field.onChange(sanitizeEmail(text))}
            onBlur={field.onBlur}
            error={errors.email?.message}
            maxLength={MAX_EMAIL_LENGTH}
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
            // Sent exactly as typed: changing it would reject valid passwords.
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={errors.password?.message}
            maxLength={MAX_PASSWORD_LENGTH}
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
      {errors.root?.message && <ErrorBanner message={errors.root.message} />}
      <View style={styles.action}>
        <Button title="Iniciar sesión" isLoading={isSubmitting} onPress={() => void submit()} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.md },
  action: { marginTop: spacing.sm },
});
