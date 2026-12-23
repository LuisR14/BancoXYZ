import { Modal, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/shared/components/Button';
import { colors, radius, spacing, typography } from '@/theme';

import type { TransferRequest } from '../types';
import { TransferDetails } from './TransferDetails';

type ConfirmTransferModalProps = {
  transfer: TransferRequest;
  isSending: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmTransferModal({
  transfer,
  isSending,
  onConfirm,
  onCancel,
}: ConfirmTransferModalProps) {
  // Once sent, the transfer can no longer be cancelled.
  const cancel = () => {
    if (!isSending) onCancel();
  };

  return (
    <Modal transparent animationType="fade" statusBarTranslucent onRequestClose={cancel}>
      <View style={styles.backdrop}>
        <SafeAreaView edges={['bottom']} accessibilityViewIsModal style={styles.sheet}>
          <Text accessibilityRole="header" style={styles.title}>
            Confirma la transferencia
          </Text>
          <TransferDetails transfer={transfer} />
          <View style={styles.actions}>
            <Button title="Confirmar" isLoading={isSending} onPress={onConfirm} />
            {!isSending && <Button title="Cancelar" variant="secondary" onPress={cancel} />}
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(11, 51, 64, 0.6)' },
  sheet: {
    gap: spacing.lg,
    padding: spacing.lg,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  title: { ...typography.subtitle, color: colors.text },
  actions: { gap: spacing.sm },
});
