import { DetailRows } from '@/shared/components/DetailRows';
import { formatDate, isFutureDate } from '@/shared/utils/date';
import { formatMoney } from '@/shared/utils/money';

import type { TransferRequest } from '../types';

type TransferDetailsProps = { transfer: TransferRequest };

/** Summary of a transfer that is being sent. */
export function TransferDetails({ transfer }: TransferDetailsProps) {
  const date = formatDate(transfer.transferDate);

  return (
    <DetailRows
      rows={[
        ['Valor', formatMoney(transfer.value, transfer.currency)],
        ['Destinatario', transfer.payeerDocument],
        ['Fecha', isFutureDate(transfer.transferDate) ? date : `Hoy, ${date}`],
      ]}
    />
  );
}
