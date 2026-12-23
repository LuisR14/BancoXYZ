import { StyleSheet, Text } from 'react-native';

import { colors, typography } from '@/theme';

type ScreenHeaderProps = { title: string };

export function ScreenHeader({ title }: ScreenHeaderProps) {
  return (
    <Text accessibilityRole="header" style={styles.title}>
      {title}
    </Text>
  );
}

const styles = StyleSheet.create({
  title: { ...typography.title, color: colors.primary },
});
