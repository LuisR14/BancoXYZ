import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useBalance } from '@/features/account/hooks/useBalance';
import type { MainTabParamList } from '@/navigation/types';
import { ApiError } from '@/services/api/ApiError';
import { ErrorBanner } from '@/shared/components/ErrorBanner';
import { LoadError } from '@/shared/components/LoadError';
import { ScreenHeader } from '@/shared/components/ScreenHeader';
import { Skeleton } from '@/shared/components/Skeleton';
import { colors, spacing } from '@/theme';

import { ConfirmTransferModal } from '../components/ConfirmTransferModal';
import { TransferForm } from '../components/TransferForm';
import { TransferSuccess } from '../components/TransferSuccess';
import { useCreateTransfer } from '../hooks/useTransfers';
import type { TransferRequest } from '../types';

type NewTransferScreenProps = BottomTabScreenProps<MainTabParamList, 'NewTransfer'>;

function transferErrorMessage(error: Error): string {
  const kind = error instanceof ApiError ? error.kind : 'unknown';
  return kind === 'invalid-request'
    ? 'La transferencia fue rechazada. Revisa los datos e inténtalo de nuevo.'
    : // The bank may have processed it, so a blind retry could send the money twice.
      'No pudimos confirmar la transferencia. Revisa tus movimientos antes de repetirla.';
}

export function NewTransferScreen({ navigation }: NewTransferScreenProps) {
  const { data: balance, isError, refetch } = useBalance();
  const createTransfer = useCreateTransfer();
  const [draft, setDraft] = useState<TransferRequest | null>(null);

  const review = (request: TransferRequest) => {
    createTransfer.reset();
    setDraft(request);
  };

  const confirm = () => {
    if (draft) createTransfer.mutate(draft, { onSettled: () => setDraft(null) });
  };

  const renderContent = () => {
    if (createTransfer.isSuccess) {
      return (
        <TransferSuccess
          transfer={createTransfer.variables}
          onViewTransfers={() => {
            createTransfer.reset();
            navigation.navigate('TransferList');
          }}
          onNewTransfer={createTransfer.reset}
        />
      );
    }
    if (balance) {
      return (
        <>
          {createTransfer.error && (
            <ErrorBanner message={transferErrorMessage(createTransfer.error)} />
          )}
          <TransferForm balance={balance} onSubmit={review} />
        </>
      );
    }
    if (isError) {
      return <LoadError message="No pudimos cargar tu cuenta." onRetry={() => void refetch()} />;
    }
    return (
      <View accessible accessibilityLabel="Cargando tu cuenta" style={styles.loading}>
        <Skeleton width="100%" height={52} color={colors.border} />
        <Skeleton width="100%" height={52} color={colors.border} />
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView behavior="padding" style={styles.fill}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <ScreenHeader title="Transferir" />
          {renderContent()}
        </ScrollView>
      </KeyboardAvoidingView>
      {draft && (
        <ConfirmTransferModal
          transfer={draft}
          isSending={createTransfer.isPending}
          onConfirm={confirm}
          onCancel={() => setDraft(null)}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  fill: { flex: 1 },
  content: { gap: spacing.lg, padding: spacing.lg },
  loading: { gap: spacing.md },
});
