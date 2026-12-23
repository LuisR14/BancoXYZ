import { useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/features/auth/context/AuthContext';
import { RecentTransfers } from '@/features/transfers/components/RecentTransfers';
import { useTransfers } from '@/features/transfers/hooks/useTransfers';
import type { MainTabScreenProps } from '@/navigation/types';
import { IconButton } from '@/shared/components/IconButton';
import { ScreenHeader } from '@/shared/components/ScreenHeader';
import { colors, spacing } from '@/theme';

import { BalanceCard } from '../components/BalanceCard';
import { QuickAction } from '../components/QuickAction';
import { useBalance } from '../hooks/useBalance';

type HomeScreenProps = MainTabScreenProps<'Home'>;

export function HomeScreen({ navigation }: HomeScreenProps) {
  const { user, signOut } = useAuth();
  const { refetch: refetchBalance } = useBalance();
  const { refetch: refetchTransfers } = useTransfers();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const refresh = async () => {
    setIsRefreshing(true);
    await Promise.all([refetchBalance(), refetchTransfers()]);
    setIsRefreshing(false);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => void refresh()}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
      >
        <ScreenHeader
          title={`Hola, ${user?.name ?? ''}`}
          action={
            <IconButton
              icon="log-out-outline"
              label="Cerrar sesión"
              color={colors.primary}
              onPress={() => void signOut()}
            />
          }
        />
        <Animated.View entering={FadeInDown.duration(350)}>
          <BalanceCard />
        </Animated.View>
        <Animated.View entering={FadeInDown.delay(100).duration(350)} style={styles.actions}>
          <QuickAction
            icon="swap-horizontal-outline"
            title="Transferir"
            onPress={() => navigation.navigate('NewTransfer')}
          />
          <QuickAction
            icon="list-outline"
            title="Ver movimientos"
            onPress={() => navigation.navigate('TransferList')}
          />
        </Animated.View>
        <RecentTransfers
          onSelect={(transfer) => navigation.navigate('TransferDetail', { transfer })}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { gap: spacing.lg, padding: spacing.lg },
  actions: { flexDirection: 'row', gap: spacing.md },
});
