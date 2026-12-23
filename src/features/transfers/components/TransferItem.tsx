import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { formatDate, isFutureDate } from '@/shared/utils/date';
import { formatMoney } from '@/shared/utils/money';
import { colors, spacing, typography } from '@/theme';

import type { Transfer } from '../types';

type TransferItemProps = { transfer: Transfer; onPress: (transfer: Transfer) => void };

export function TransferItem({ transfer, onPress }: TransferItemProps) {
  const isScheduled = isFutureDate(transfer.date);
  const date = formatDate(transfer.date);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint="Abre el detalle de la transferencia"
      onPress={() => onPress(transfer)}
      style={({ pressed }) => [styles.item, pressed && styles.pressed]}
    >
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
      <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  item: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: 12 },
  pressed: { opacity: 0.6 },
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
