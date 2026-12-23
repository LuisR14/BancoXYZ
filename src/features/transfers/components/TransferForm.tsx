import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';

import type { Balance } from '@/features/account/types';
import { Button } from '@/shared/components/Button';
import { DateField } from '@/shared/components/DateField';
import { SegmentedControl } from '@/shared/components/SegmentedControl';
import { TextField } from '@/shared/components/TextField';
import { addDays, toIsoDate } from '@/shared/utils/date';
import { formatCents, formatMoney } from '@/shared/utils/money';
import { spacing } from '@/theme';

import type { TransferRequest } from '../types';

type TransferFormProps = {
  balance: Balance;
  onSubmit: (request: TransferRequest) => void;
};

type FormValues = {
  payeerDocument: string;
  /** Kept in cents to avoid floating point errors while typing. */
  cents: number;
  timing: 'now' | 'scheduled';
  scheduledDate: Date;
};

const MAX_AMOUNT_DIGITS = 11;

const TIMING_OPTIONS = [
  { value: 'now', label: 'Ahora' },
  { value: 'scheduled', label: 'Programar' },
] as const;

function onlyDigits(text: string): string {
  return text.replace(/\D/g, '');
}

export function TransferForm({ balance, onSubmit }: TransferFormProps) {
  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      payeerDocument: '',
      cents: 0,
      timing: 'now',
      scheduledDate: addDays(new Date(), 1),
    },
  });
  const isScheduled = watch('timing') === 'scheduled';

  const submit = handleSubmit(({ payeerDocument, cents, timing, scheduledDate }) =>
    onSubmit({
      value: cents / 100,
      currency: balance.currency,
      payeerDocument,
      transferDate: toIsoDate(timing === 'scheduled' ? scheduledDate : new Date()),
    }),
  );

  return (
    <View style={styles.form}>
      <Controller
        control={control}
        name="payeerDocument"
        rules={{ required: 'Ingresa el documento del destinatario.' }}
        render={({ field }) => (
          <TextField
            ref={field.ref}
            label="Documento del destinatario"
            placeholder="Solo números"
            value={field.value}
            onChangeText={(text) => field.onChange(onlyDigits(text))}
            onBlur={field.onBlur}
            error={errors.payeerDocument?.message}
            keyboardType="number-pad"
            maxLength={20}
          />
        )}
      />
      <Controller
        control={control}
        name="cents"
        rules={{
          validate: (cents, { timing }) => {
            if (cents <= 0) return 'Ingresa un valor mayor que cero.';
            const exceedsBalance = cents > Math.round(balance.accountBalance * 100);
            // A scheduled transfer is charged later, when the balance may be different.
            if (timing === 'now' && exceedsBalance) {
              return `Supera tu saldo de ${formatMoney(balance.accountBalance, balance.currency)}.`;
            }
            return true;
          },
        }}
        render={({ field }) => (
          <TextField
            ref={field.ref}
            label={`Valor (${balance.currency})`}
            value={formatCents(field.value)}
            // Digits fill the amount from the right, as in a payment terminal.
            onChangeText={(text) =>
              field.onChange(Number(onlyDigits(text).slice(0, MAX_AMOUNT_DIGITS)))
            }
            onBlur={field.onBlur}
            error={errors.cents?.message}
            keyboardType="number-pad"
          />
        )}
      />
      <Controller
        control={control}
        name="timing"
        rules={{ deps: 'cents' }}
        render={({ field }) => (
          <SegmentedControl
            options={TIMING_OPTIONS}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />
      {isScheduled && (
        <Controller
          control={control}
          name="scheduledDate"
          render={({ field }) => (
            <DateField
              label="Fecha de la transferencia"
              value={field.value}
              minimumDate={addDays(new Date(), 1)}
              onChange={field.onChange}
            />
          )}
        />
      )}
      <View style={styles.action}>
        <Button title="Continuar" onPress={() => void submit()} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.md },
  action: { marginTop: spacing.sm },
});
