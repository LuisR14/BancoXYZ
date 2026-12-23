import type { ComponentProps } from 'react';

import { formatCents } from '@/shared/utils/money';
import { onlyDigits } from '@/shared/utils/text';

import { TextField } from './TextField';

type AmountFieldProps = Omit<
  ComponentProps<typeof TextField>,
  'value' | 'onChangeText' | 'keyboardType' | 'secureTextEntry'
> & {
  /** Amount in cents, or null to leave the field empty. */
  cents: number | null;
  onChangeCents: (cents: number) => void;
};

const MAX_DIGITS = 11;

/** Money input whose digits fill the amount from the right, as in a payment terminal. */
export function AmountField({ cents, onChangeCents, ...fieldProps }: AmountFieldProps) {
  return (
    <TextField
      {...fieldProps}
      value={cents === null ? '' : formatCents(cents)}
      onChangeText={(text) => onChangeCents(Number(onlyDigits(text).slice(0, MAX_DIGITS)))}
      keyboardType="number-pad"
    />
  );
}
