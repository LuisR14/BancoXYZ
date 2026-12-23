import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';

import { Button } from '@/shared/components/Button';
import { isFutureDate } from '@/shared/utils/date';
import { colors, radius, spacing, typography } from '@/theme';

import type { TransferRequest } from '../types';
import { TransferDetails } from './TransferDetails';

type TransferSuccessProps = {
  transfer: TransferRequest;
  onViewTransfers: () => void;
  onNewTransfer: () => void;
};

export function TransferSuccess({
  transfer,
  onViewTransfers,
  onNewTransfer,
}: TransferSuccessProps) {
  return (
    <View style={styles.container}>
      <Animated.View entering={ZoomIn.springify()} style={styles.icon}>
        <Ionicons name="checkmark" size={44} color={colors.onPrimary} />
      </Animated.View>
      <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.title}>
        {isFutureDate(transfer.transferDate) ? 'Transferencia programada' : 'Transferencia enviada'}
      </Text>
      <Animated.View entering={FadeInDown.delay(150).duration(300)} style={styles.card}>
        <TransferDetails transfer={transfer} />
      </Animated.View>
      <View style={styles.actions}>
        <Button title="Ver movimientos" onPress={onViewTransfers} />
        <Button title="Hacer otra transferencia" variant="secondary" onPress={onNewTransfer} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: spacing.lg, paddingTop: spacing.lg },
  icon: {
    width: 80,
    height: 80,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 40,
    backgroundColor: colors.success,
  },
  title: { ...typography.subtitle, color: colors.text },
  card: {
    alignSelf: 'stretch',
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  actions: { alignSelf: 'stretch', gap: spacing.sm },
});
