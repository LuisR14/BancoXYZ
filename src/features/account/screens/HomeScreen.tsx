import { Button, Text } from 'react-native';

import { useAuth } from '@/features/auth/context/AuthContext';
import { Screen } from '@/shared/components/Screen';
import { formatMoney } from '@/shared/utils/money';
import { colors } from '@/theme';

import { useBalance } from '../hooks/useBalance';

// TODO: replace the plain text with the BalanceCard component.
export function HomeScreen() {
  const { user, signOut } = useAuth();
  const { data: balance } = useBalance();
  return (
    <Screen title={`Hola, ${user?.name ?? ''}`}>
      <Text>
        {balance ? formatMoney(balance.accountBalance, balance.currency) : 'Cargando saldo…'}
      </Text>
      <Button title="Cerrar sesión" color={colors.primary} onPress={() => void signOut()} />
    </Screen>
  );
}
