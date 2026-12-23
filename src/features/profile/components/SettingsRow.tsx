import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { colors, spacing, typography } from '@/theme';

type SettingsRowProps = {
  icon: ComponentProps<typeof Ionicons>['name'];
  title: string;
  description: string;
};

type SettingsLinkProps = SettingsRowProps & { onPress: () => void };

type SettingsToggleProps = SettingsRowProps & {
  value: boolean;
  onValueChange: (value: boolean) => void;
};

export function SettingsLink({ onPress, ...content }: SettingsLinkProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={content.title}
      accessibilityHint={content.description}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <RowContent {...content} />
      <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
    </Pressable>
  );
}

export function SettingsToggle({ value, onValueChange, ...content }: SettingsToggleProps) {
  return (
    <View style={styles.row}>
      <RowContent {...content} />
      <Switch
        accessibilityLabel={content.title}
        accessibilityHint={content.description}
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: colors.border, true: colors.primary }}
        thumbColor={colors.surface}
        ios_backgroundColor={colors.border}
      />
    </View>
  );
}

function RowContent({ icon, title, description }: SettingsRowProps) {
  return (
    <>
      <Ionicons name={icon} size={22} color={colors.primary} />
      <View style={styles.text}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 64,
    paddingVertical: spacing.sm,
  },
  pressed: { opacity: 0.6 },
  text: { flex: 1 },
  title: { ...typography.body, fontWeight: '600', color: colors.text },
  description: { ...typography.caption, color: colors.textMuted },
});
