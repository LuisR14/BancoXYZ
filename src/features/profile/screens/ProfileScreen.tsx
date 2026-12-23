import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/features/auth/context/AuthContext';
import type { MainTabScreenProps } from '@/navigation/types';
import { deviceAuth } from '@/services/deviceAuth';
import type { Preferences } from '@/services/storage/preferencesStorage';
import { Button } from '@/shared/components/Button';
import { ErrorBanner } from '@/shared/components/ErrorBanner';
import { ScreenHeader } from '@/shared/components/ScreenHeader';
import { colors, radius, spacing, typography } from '@/theme';

import { SettingsLink, SettingsToggle } from '../components/SettingsRow';
import { SettingsSection } from '../components/SettingsSection';
import { usePreferences } from '../context/PreferencesContext';

type ProfileScreenProps = MainTabScreenProps<'Profile'>;

export function ProfileScreen({ navigation }: ProfileScreenProps) {
  const { user, signOut } = useAuth();
  const { preferences, updatePreferences } = usePreferences();
  const [error, setError] = useState<string | null>(null);

  const save = async (changes: Partial<Preferences>) => {
    setError(null);
    try {
      await updatePreferences(changes);
    } catch {
      setError('No pudimos guardar el cambio. Inténtalo de nuevo.');
    }
  };

  // Turning the lock off needs the same proof as unlocking the app.
  const toggleAppLock = async (isAppLockEnabled: boolean) => {
    setError(null);
    try {
      if (!(await deviceAuth.isAvailable())) {
        setError('Configura primero un código, huella o rostro en los ajustes de tu teléfono.');
        return;
      }
      if (!(await deviceAuth.authenticate('Confirma tu identidad'))) return;
    } catch {
      setError('No pudimos verificar tu identidad. Inténtalo de nuevo.');
      return;
    }
    await save({ isAppLockEnabled });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content}>
        <ScreenHeader title="Perfil" />
        <View accessible style={styles.user}>
          <View style={styles.avatar}>
            <Ionicons name="person-outline" size={28} color={colors.primary} />
          </View>
          <View style={styles.userText}>
            <Text style={styles.name}>{user?.name}</Text>
            <Text style={styles.email}>{user?.email}</Text>
          </View>
        </View>
        {error && <ErrorBanner message={error} />}
        <SettingsSection title="Seguridad">
          <SettingsLink
            icon="key-outline"
            title="Cambiar contraseña"
            description="Actualiza la clave con la que inicias sesión"
            onPress={() => navigation.navigate('ChangePassword')}
          />
          <View style={styles.separator} />
          <SettingsToggle
            icon="finger-print-outline"
            title="Bloqueo de la app"
            description="Pide tu huella, rostro o código al abrir la app o volver tras un minuto"
            value={preferences.isAppLockEnabled}
            onValueChange={(value) => void toggleAppLock(value)}
          />
        </SettingsSection>
        <SettingsSection title="Privacidad">
          <SettingsToggle
            icon="eye-off-outline"
            title="Ocultar saldo"
            description="Muestra el saldo solo cuando toques el icono del ojo"
            value={preferences.isBalanceHidden}
            onValueChange={(isBalanceHidden) => void save({ isBalanceHidden })}
          />
        </SettingsSection>
        <Button title="Cerrar sesión" variant="secondary" onPress={() => void signOut()} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { gap: spacing.lg, padding: spacing.lg },
  user: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatar: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.lg,
    backgroundColor: colors.accent,
  },
  userText: { flex: 1 },
  name: { ...typography.subtitle, color: colors.text },
  email: { ...typography.body, color: colors.textMuted },
  separator: { height: 1, backgroundColor: colors.border },
});
