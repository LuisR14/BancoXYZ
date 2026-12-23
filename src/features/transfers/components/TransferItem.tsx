import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

import { formatDate, isFutureDate } from '@/shared/utils/date';
import { formatMoney } from '@/shared/utils/money';
import { colors, spacing, typography } from '@/theme';

import type { Transfer } from '../types';

type TransferItemProps = { transfer: Transfer };

export function TransferItem({ transfer }: TransferItemProps) {
  const isScheduled = isFutureDate(transfer.date);
  const date = formatDate(transfer.date);

  return (
    <View accessible style={styles.item}>
      <View style={styles.icon}>
        <Ionicons
          name={isScheduled ? 'time-outline' : 'arrow-up-outline'}
          size={20}
          color={colors.primary}
        />
      </View>
      <View style={styles.details}>
        <Text numberOfLines={1} style={styles.name}>
          {transfer.payeer.name}
        </Text>
        <Text style={styles.date}>{isScheduled ? `Programada: ${date}` : date}</Text>
      </View>
      <Text style={styles.value}>{formatMoney(transfer.value, transfer.currency)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  item: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: 12 },
  icon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    backgroundColor: colors.accent,
  },
  details: { flex: 1 },
  name: { ...typography.body, fontWeight: '600', color: colors.text },
  date: { ...typography.caption, color: colors.textMuted },
  value: { ...typography.body, fontWeight: '600', color: colors.text },
});
