import { StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography } from '@/theme';

type DetailRowsProps = { rows: readonly (readonly [label: string, value: string])[] };

export function DetailRows({ rows }: DetailRowsProps) {
  return (
    <View style={styles.list}>
      {rows.map(([label, value]) => (
        <View key={label} accessible style={styles.row}>
          <Text style={styles.label}>{label}</Text>
          <Text style={styles.value}>{value}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { alignSelf: 'stretch', gap: spacing.md },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md },
  label: { ...typography.body, color: colors.textMuted },
  value: {
    ...typography.body,
    flexShrink: 1,
    fontWeight: '600',
    textAlign: 'right',
    color: colors.text,
  },
});
