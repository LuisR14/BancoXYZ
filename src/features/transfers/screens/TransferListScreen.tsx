import { Text } from 'react-native';

import { Screen } from '@/shared/components/Screen';

import { useTransfers } from '../hooks/useTransfers';

// TODO: add the transfer list and its filters.
export function TransferListScreen() {
  const { data: transfers } = useTransfers();
  return (
    <Screen title="Movimientos">
      <Text>{transfers ? `${transfers.length} transferencias` : 'Cargando transferencias…'}</Text>
    </Screen>
  );
}
