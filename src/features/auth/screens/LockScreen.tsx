import Ionicons from '@expo/vector-icons/Ionicons';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { deviceAuth } from '@/services/deviceAuth';
import { Button } from '@/shared/components/Button';
import { colors, radius, spacing, typography } from '@/theme';

import { useAuth } from '../context/AuthContext';

type LockScreenProps = { onUnlock: () => void };

export function LockScreen({ onUnlock }: LockScreenProps) {
  const { signOut } = useAuth();
  const [isVerifying, setIsVerifying] = useState(false);

  const unlock = useCallback(async () => {
    setIsVerifying(true);
    const isOwner = await deviceAuth.authenticate('Desbloquea BancoXYZ').catch(() => false);
    if (isOwner) onUnlock();
    else setIsVerifying(false);
  }, [onUnlock]);

  // Asks once on opening. After a cancellation the button is the way to try again.
  useEffect(() => {
    void unlock();
  }, []);

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.message}>
        <View style={styles.icon}>
          <Ionicons name="lock-closed-outline" size={36} color={colors.primary} />
        </View>
        <Text accessibilityRole="header" style={styles.title}>
          BancoXYZ está bloqueada
        </Text>
        <Text style={styles.description}>Verifica tu identidad para continuar.</Text>
      </View>
      <View style={styles.actions}>
        <Button title="Desbloquear" isLoading={isVerifying} onPress={() => void unlock()} />
        <Button title="Cerrar sesión" variant="secondary" onPress={() => void signOut()} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: spacing.lg, backgroundColor: colors.background },
  message: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md },
  icon: {
    width: 68,
    height: 68,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.lg,
    backgroundColor: colors.accent,
  },
  title: { ...typography.subtitle, color: colors.text },
  description: { ...typography.body, textAlign: 'center', color: colors.textMuted },
  actions: { gap: spacing.sm },
});
