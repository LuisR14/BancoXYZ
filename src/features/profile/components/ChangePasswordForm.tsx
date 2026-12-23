import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';

import type { ChangePasswordRequest } from '@/features/auth/types';
import { ApiError } from '@/services/api/ApiError';
import { Button } from '@/shared/components/Button';
import { ErrorBanner } from '@/shared/components/ErrorBanner';
import { TextField } from '@/shared/components/TextField';
import { isStrongPassword, MAX_PASSWORD_LENGTH } from '@/shared/utils/password';
import { spacing } from '@/theme';

type ChangePasswordFormProps = { onSubmit: (request: ChangePasswordRequest) => Promise<void> };

type FormValues = ChangePasswordRequest & { confirmation: string };

function changePasswordErrorMessage(error: unknown): string {
  const kind = error instanceof ApiError ? error.kind : 'unknown';
  switch (kind) {
    case 'invalid-request':
      return 'La contraseña actual no es correcta.';
    case 'network':
      return 'No pudimos conectarnos. Revisa tu conexión e inténtalo de nuevo.';
    default:
      return 'No pudimos cambiar la contraseña. Inténtalo de nuevo.';
  }
}

export function ChangePasswordForm({ onSubmit }: ChangePasswordFormProps) {
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    defaultValues: { currentPassword: '', newPassword: '', confirmation: '' },
  });

  const submit = handleSubmit(async ({ currentPassword, newPassword }) => {
    try {
      await onSubmit({ currentPassword, newPassword });
    } catch (error) {
      setError('root', { message: changePasswordErrorMessage(error) });
    }
  });

  const passwordProps = {
    editable: !isSubmitting,
    maxLength: MAX_PASSWORD_LENGTH,
    secureTextEntry: true,
    autoCapitalize: 'none',
    autoCorrect: false,
  } as const;

  return (
    <View style={styles.form}>
      <Controller
        control={control}
        name="currentPassword"
        rules={{ required: 'Ingresa tu contraseña actual.' }}
        render={({ field }) => (
          <TextField
            {...passwordProps}
            ref={field.ref}
            label="Contraseña actual"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={errors.currentPassword?.message}
            autoComplete="current-password"
          />
        )}
      />
      <Controller
        control={control}
        name="newPassword"
        rules={{
          deps: 'confirmation',
          validate: (password, { currentPassword }) => {
            if (!isStrongPassword(password)) {
              return 'Usa al menos 8 caracteres, con letras y números.';
            }
            return password !== currentPassword || 'Debe ser distinta de la actual.';
          },
        }}
        render={({ field }) => (
          <TextField
            {...passwordProps}
            ref={field.ref}
            label="Nueva contraseña"
            placeholder="8 caracteres, letras y números"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={errors.newPassword?.message}
            autoComplete="new-password"
          />
        )}
      />
      <Controller
        control={control}
        name="confirmation"
        rules={{
          validate: (confirmation, { newPassword }) =>
            confirmation === newPassword || 'Las contraseñas no coinciden.',
        }}
        render={({ field }) => (
          <TextField
            {...passwordProps}
            ref={field.ref}
            label="Repite la nueva contraseña"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={errors.confirmation?.message}
            autoComplete="new-password"
            returnKeyType="go"
            onSubmitEditing={() => void submit()}
          />
        )}
      />
      {errors.root?.message && <ErrorBanner message={errors.root.message} />}
      <View style={styles.action}>
        <Button title="Guardar contraseña" isLoading={isSubmitting} onPress={() => void submit()} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.md },
  action: { marginTop: spacing.sm },
});
