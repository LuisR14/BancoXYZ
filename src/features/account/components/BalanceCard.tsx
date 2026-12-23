import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { IconButton } from '@/shared/components/IconButton';
import { LoadError } from '@/shared/components/LoadError';
import { Skeleton } from '@/shared/components/Skeleton';
import { formatMoney } from '@/shared/utils/money';
import { colors, radius, spacing, typography } from '@/theme';

import { useBalance } from '../hooks/useBalance';

const AMOUNT_HEIGHT = 44;

type BalanceCardProps = { isInitiallyHidden?: boolean };

export function BalanceCard({ isInitiallyHidden = false }: BalanceCardProps) {
  const { data: balance, isError, refetch } = useBalance();
  const [isHidden, setIsHidden] = useState(isInitiallyHidden);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.label}>Saldo disponible</Text>
        {balance && (
          <IconButton
            icon={isHidden ? 'eye-outline' : 'eye-off-outline'}
            label={isHidden ? 'Mostrar saldo' : 'Ocultar saldo'}
            color={colors.accent}
            onPress={() => setIsHidden((current) => !current)}
          />
        )}
      </View>
      {balance ? (
        <Animated.Text
          // Remounts on every change so the new amount fades in.
          key={`${balance.accountBalance}-${isHidden}`}
          entering={FadeIn.duration(300)}
          accessibilityLabel={isHidden ? 'Saldo oculto' : undefined}
          adjustsFontSizeToFit
          numberOfLines={1}
          style={styles.amount}
        >
          {isHidden ? '••••••' : formatMoney(balance.accountBalance, balance.currency)}
        </Animated.Text>
      ) : isError ? (
        <LoadError
          message="No pudimos cargar tu saldo."
          color={colors.onPrimary}
          onRetry={() => void refetch()}
        />
      ) : (
        <View accessible accessibilityLabel="Cargando saldo" style={styles.loading}>
          <Skeleton width="60%" height={32} color={colors.accent} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 140,
    justifyContent: 'center',
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.primary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 48,
  },
  label: { ...typography.body, color: colors.accent },
  amount: {
    height: AMOUNT_HEIGHT,
    fontSize: 34,
    lineHeight: AMOUNT_HEIGHT,
    fontWeight: '700',
    color: colors.onPrimary,
  },
  loading: { height: AMOUNT_HEIGHT, justifyContent: 'center' },
});
