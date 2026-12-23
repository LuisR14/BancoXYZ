import Ionicons from '@expo/vector-icons/Ionicons';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';

import type { MainStackScreenProps } from '@/navigation/types';
import { DetailRows } from '@/shared/components/DetailRows';
import { formatDate, isFutureDate } from '@/shared/utils/date';
import { formatMoney } from '@/shared/utils/money';
import { colors, radius, spacing, typography } from '@/theme';

type TransferDetailScreenProps = MainStackScreenProps<'TransferDetail'>;

export function TransferDetailScreen({ route }: TransferDetailScreenProps) {
  const { value, currency, date, payeer } = route.params.transfer;
  const isScheduled = isFutureDate(date);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.summary}>
        <Animated.View entering={ZoomIn.duration(250)} style={styles.icon}>
          <Ionicons
            name={isScheduled ? 'time-outline' : 'arrow-up-outline'}
            size={32}
            color={colors.primary}
          />
        </Animated.View>
        <Text adjustsFontSizeToFit numberOfLines={1} style={styles.value}>
          {formatMoney(value, currency)}
        </Text>
        <Text style={styles.payee}>Para {payeer.name}</Text>
      </View>
      <Animated.View entering={FadeInDown.delay(100).duration(300)} style={styles.card}>
        <DetailRows
          rows={[
            ['Estado', isScheduled ? 'Programada' : 'Realizada'],
            [isScheduled ? 'Se enviará el' : 'Fecha', formatDate(date)],
            ['Destinatario', payeer.name],
            ['Documento', payeer.document],
            ['Moneda', currency],
          ]}
        />
      </Animated.View>
      {isScheduled && (
        <Text style={styles.note}>El valor se descontará de tu saldo en la fecha programada.</Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.background },
  content: { gap: spacing.lg, padding: spacing.lg },
  summary: { alignItems: 'center', gap: spacing.sm },
  icon: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 32,
    backgroundColor: colors.accent,
  },
  value: { ...typography.title, color: colors.text },
  payee: { ...typography.body, textAlign: 'center', color: colors.textMuted },
  card: {
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  note: { ...typography.caption, textAlign: 'center', color: colors.textMuted },
});
