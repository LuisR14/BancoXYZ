import Ionicons from '@expo/vector-icons/Ionicons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { formatDate, toIsoDate } from '@/shared/utils/date';
import { colors, radius, spacing, typography } from '@/theme';

type DateFieldProps = {
  label: string;
  /** null shows the placeholder. */
  value: Date | null;
  placeholder?: string;
  minimumDate?: Date;
  maximumDate?: Date;
  onChange: (date: Date) => void;
};

export function DateField({
  label,
  value,
  placeholder = '',
  minimumDate,
  maximumDate,
  onChange,
}: DateFieldProps) {
  const [isOpen, setIsOpen] = useState(false);
  const text = value ? formatDate(toIsoDate(value)) : placeholder;

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${text}`}
        accessibilityState={{ expanded: isOpen }}
        onPress={() => setIsOpen((current) => !current)}
        style={styles.field}
      >
        <Text style={[styles.value, !value && styles.placeholder]}>{text}</Text>
        <Ionicons name="calendar-outline" size={22} color={colors.textMuted} />
      </Pressable>
      {isOpen && (
        <DateTimePicker
          mode="date"
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          accentColor={colors.primary}
          value={value ?? maximumDate ?? new Date()}
          minimumDate={minimumDate}
          maximumDate={maximumDate}
          onValueChange={(_event, date) => {
            setIsOpen(false);
            onChange(date);
          }}
          onDismiss={() => setIsOpen(false)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.xs },
  label: { ...typography.caption, fontWeight: '600', color: colors.text },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 52,
    paddingHorizontal: spacing.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  value: { ...typography.body, color: colors.text },
  placeholder: { color: colors.textMuted },
});
