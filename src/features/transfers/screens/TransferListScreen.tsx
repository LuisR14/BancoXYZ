import { useMemo, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { MainTabScreenProps } from '@/navigation/types';
import { Button } from '@/shared/components/Button';
import { LoadError } from '@/shared/components/LoadError';
import { ScreenHeader } from '@/shared/components/ScreenHeader';
import { Skeleton } from '@/shared/components/Skeleton';
import { colors, spacing, typography } from '@/theme';

import { TransferFiltersPanel } from '../components/TransferFiltersPanel';
import { TransferItem } from '../components/TransferItem';
import { useTransfers } from '../hooks/useTransfers';
import type { Transfer } from '../types';
import { filterTransfers, NO_FILTERS } from '../utils/filterTransfers';

const SKELETON_ROWS = 5;

type TransferListScreenProps = MainTabScreenProps<'TransferList'>;

export function TransferListScreen({ navigation }: TransferListScreenProps) {
  const { data: transfers, isError, refetch } = useTransfers();
  const [filters, setFilters] = useState(NO_FILTERS);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const results = useMemo(() => filterTransfers(transfers ?? [], filters), [transfers, filters]);

  const refresh = async () => {
    setIsRefreshing(true);
    await refetch();
    setIsRefreshing(false);
  };

  const openDetail = (transfer: Transfer) => navigation.navigate('TransferDetail', { transfer });

  const renderEmpty = () => {
    if (!transfers) {
      return isError ? (
        <LoadError message="No pudimos cargar tus movimientos." onRetry={() => void refetch()} />
      ) : (
        <View accessible accessibilityLabel="Cargando movimientos" style={styles.loading}>
          {Array.from({ length: SKELETON_ROWS }, (_, index) => (
            <Skeleton key={index} width="100%" height={48} color={colors.border} />
          ))}
        </View>
      );
    }
    if (transfers.length === 0) {
      return <Text style={styles.message}>Aún no has hecho transferencias.</Text>;
    }
    return (
      <View style={styles.noResults}>
        <Text style={styles.message}>Ninguna transferencia coincide con los filtros.</Text>
        <Button
          title="Limpiar filtros"
          variant="secondary"
          onPress={() => setFilters(NO_FILTERS)}
        />
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <FlatList
        data={results}
        // The API does not identify transfers, so the position completes the key.
        keyExtractor={(transfer, index) =>
          `${transfer.date}-${transfer.payeer.document}-${transfer.value}-${index}`
        }
        renderItem={({ item }) => <TransferItem transfer={item} onPress={openDetail} />}
        ItemSeparatorComponent={Separator}
        ListHeaderComponent={
          <View style={styles.header}>
            <ScreenHeader title="Movimientos" />
            <TransferFiltersPanel filters={filters} onChange={setFilters} />
            {results.length > 0 && (
              <Text accessibilityLiveRegion="polite" style={styles.count}>
                {results.length === 1 ? '1 transferencia' : `${results.length} transferencias`}
              </Text>
            )}
          </View>
        }
        ListEmptyComponent={renderEmpty()}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => void refresh()}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
      />
    </SafeAreaView>
  );
}

function Separator() {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg },
  header: { gap: spacing.md, marginBottom: spacing.sm },
  count: { ...typography.caption, color: colors.textMuted },
  separator: { height: 1, backgroundColor: colors.border },
  loading: { gap: spacing.md },
  noResults: { gap: spacing.md },
  message: { ...typography.body, color: colors.textMuted },
});
