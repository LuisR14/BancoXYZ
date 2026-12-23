import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { AmountField } from '@/shared/components/AmountField';
import { Button } from '@/shared/components/Button';
import { DateField } from '@/shared/components/DateField';
import { TextField } from '@/shared/components/TextField';
import { sanitizeText } from '@/shared/utils/text';
import { colors, radius, spacing, typography } from '@/theme';

import { countPanelFilters, NO_FILTERS, type TransferFilters } from '../utils/filterTransfers';

const MAX_NAME_LENGTH = 60;

type TransferFiltersPanelProps = {
  filters: TransferFilters;
  onChange: (filters: TransferFilters) => void;
};

export function TransferFiltersPanel({ filters, onChange }: TransferFiltersPanelProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const activeCount = countPanelFilters(filters);
  const title = activeCount > 0 ? `Valor y fecha (${activeCount})` : 'Valor y fecha';

  const update = (changes: Partial<TransferFilters>) => onChange({ ...filters, ...changes });

  return (
    <View style={styles.container}>
      <TextField
        label="Destinatario"
        placeholder="Buscar por nombre"
        value={filters.name}
        onChangeText={(name) => update({ name: sanitizeText(name) })}
        maxLength={MAX_NAME_LENGTH}
        autoCorrect={false}
        returnKeyType="search"
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={title}
        accessibilityState={{ expanded: isExpanded }}
        onPress={() => setIsExpanded((current) => !current)}
        style={styles.toggle}
      >
        <Ionicons name="options-outline" size={20} color={colors.primary} />
        <Text style={styles.toggleText}>{title}</Text>
        <Ionicons
          name={isExpanded ? 'chevron-up' : 'chevron-down'}
          size={20}
          color={colors.primary}
        />
      </Pressable>
      {isExpanded && (
        <Animated.View entering={FadeInDown.duration(250)} style={styles.panel}>
          <View style={styles.row}>
            <View style={styles.cell}>
              <AmountField
                label="Valor mínimo"
                placeholder="0,00"
                cents={filters.minCents}
                onChangeCents={(cents) => update({ minCents: cents || null })}
              />
            </View>
            <View style={styles.cell}>
              <AmountField
                label="Valor máximo"
                placeholder="Sin límite"
                cents={filters.maxCents}
                onChangeCents={(cents) => update({ maxCents: cents || null })}
              />
            </View>
          </View>
          <DateField
            label="Desde"
            placeholder="Cualquier fecha"
            value={filters.from}
            maximumDate={filters.to ?? undefined}
            onChange={(from) => update({ from })}
          />
          <DateField
            label="Hasta"
            placeholder="Cualquier fecha"
            value={filters.to}
            minimumDate={filters.from ?? undefined}
            onChange={(to) => update({ to })}
          />
          {activeCount > 0 && (
            <Button
              title="Quitar valor y fecha"
              variant="secondary"
              onPress={() => onChange({ ...NO_FILTERS, name: filters.name })}
            />
          )}
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.sm },
  toggle: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 48 },
  toggleText: { ...typography.body, flex: 1, fontWeight: '600', color: colors.primary },
  panel: {
    gap: spacing.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  row: { flexDirection: 'row', gap: spacing.md },
  cell: { flex: 1 },
});
