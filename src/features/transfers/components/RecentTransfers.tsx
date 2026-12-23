import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { LoadError } from '@/shared/components/LoadError';
import { Skeleton } from '@/shared/components/Skeleton';
import { colors, radius, spacing, typography } from '@/theme';

import { useTransfers } from '../hooks/useTransfers';
import type { Transfer } from '../types';
import { TransferItem } from './TransferItem';

const MAX_ITEMS = 3;

type RecentTransfersProps = { onSelect: (transfer: Transfer) => void };

export function RecentTransfers({ onSelect }: RecentTransfersProps) {
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={styles.title}>
        Últimos movimientos
      </Text>
      <View style={styles.card}>
        <RecentTransfersContent onSelect={onSelect} />
      </View>
    </View>
  );
}

function RecentTransfersContent({ onSelect }: RecentTransfersProps) {
  const { data: transfers, isError, refetch } = useTransfers();

  if (!transfers) {
    return isError ? (
      <LoadError message="No pudimos cargar tus movimientos." onRetry={() => void refetch()} />
    ) : (
      <View accessible accessibilityLabel="Cargando movimientos" style={styles.loading}>
        {Array.from({ length: MAX_ITEMS }, (_, index) => (
          <Skeleton key={index} width="100%" height={40} color={colors.border} />
        ))}
      </View>
    );
  }

  if (transfers.length === 0) {
    return <Text style={styles.empty}>Aún no has hecho transferencias.</Text>;
  }

  // The API does not identify transfers, so the position completes the key.
  return transfers.slice(0, MAX_ITEMS).map((transfer, index) => (
    <Animated.View
      key={`${transfer.date}-${transfer.payeer.document}-${index}`}
      entering={FadeInDown.delay(index * 80).duration(300)}
    >
      <TransferItem transfer={transfer} onPress={onSelect} />
    </Animated.View>
  ));
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  title: { ...typography.subtitle, color: colors.text },
  card: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  loading: { gap: spacing.md, paddingVertical: spacing.sm },
  empty: { ...typography.body, paddingVertical: spacing.md, color: colors.textMuted },
});
