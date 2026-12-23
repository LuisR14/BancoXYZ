import { useHeaderHeight } from '@react-navigation/elements';
import { useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { changePassword } from '@/features/auth/api/authApi';
import type { ChangePasswordRequest } from '@/features/auth/types';
import type { MainStackScreenProps } from '@/navigation/types';
import { Button } from '@/shared/components/Button';
import { SuccessMessage } from '@/shared/components/SuccessMessage';
import { colors, spacing } from '@/theme';

import { ChangePasswordForm } from '../components/ChangePasswordForm';

type ChangePasswordScreenProps = MainStackScreenProps<'ChangePassword'>;

export function ChangePasswordScreen({ navigation }: ChangePasswordScreenProps) {
  const headerHeight = useHeaderHeight();
  const [isDone, setIsDone] = useState(false);

  // Not a query mutation, which would keep the passwords in its cache.
  const submit = async (request: ChangePasswordRequest) => {
    await changePassword(request);
    setIsDone(true);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      <KeyboardAvoidingView
        behavior="padding"
        keyboardVerticalOffset={headerHeight}
        style={styles.fill}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {isDone ? (
            <>
              <SuccessMessage title="Contraseña actualizada" />
              <Button title="Volver al perfil" onPress={navigation.goBack} />
            </>
          ) : (
            <ChangePasswordForm onSubmit={submit} />
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  fill: { flex: 1 },
  content: { gap: spacing.lg, padding: spacing.lg },
});
