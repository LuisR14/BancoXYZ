import { StyleSheet, Text, View } from 'react-native';

import { formatDate, isFutureDate } from '@/shared/utils/date';
import { formatMoney } from '@/shared/utils/money';
import { colors, spacing, typography } from '@/theme';

import type { TransferRequest } from '../types';

type TransferDetailsProps = { transfer: TransferRequest };

export function TransferDetails({ transfer }: TransferDetailsProps) {
  const date = formatDate(transfer.transferDate);
  const rows = [
    ['Valor', formatMoney(transfer.value, transfer.currency)],
    ['Destinatario', transfer.payeerDocument],
    ['Fecha', isFutureDate(transfer.transferDate) ? date : `Hoy, ${date}`],
  ] as const;

  return (
    <View style={styles.list}>
      {rows.map(([label, value]) => (
        <View key={label} accessible style={styles.row}>
          <Text style={styles.label}>{label}</Text>
          <Text style={styles.value}>{value}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { alignSelf: 'stretch', gap: spacing.md },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md },
  label: { ...typography.body, color: colors.textMuted },
  value: { ...typography.body, flexShrink: 1, fontWeight: '600', color: colors.text },
});
