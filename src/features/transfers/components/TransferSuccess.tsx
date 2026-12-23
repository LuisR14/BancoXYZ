import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { Button } from '@/shared/components/Button';
import { SuccessMessage } from '@/shared/components/SuccessMessage';
import { isFutureDate } from '@/shared/utils/date';
import { colors, radius, spacing } from '@/theme';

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
      <SuccessMessage
        title={
          isFutureDate(transfer.transferDate) ? 'Transferencia programada' : 'Transferencia enviada'
        }
      />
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
