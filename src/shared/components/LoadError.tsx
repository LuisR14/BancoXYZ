import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography } from '@/theme';

type LoadErrorProps = { message: string; onRetry: () => void; color?: string };

export function LoadError({ message, onRetry, color = colors.text }: LoadErrorProps) {
  return (
    <View style={styles.container}>
      <Text accessibilityRole="alert" style={[styles.message, { color }]}>
        {message}
      </Text>
      <Pressable accessibilityRole="button" onPress={onRetry} style={styles.retry}>
        <Text style={[styles.retryText, { color }]}>Reintentar</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'flex-start' },
  message: { ...typography.body },
  retry: { minHeight: 48, justifyContent: 'center', paddingRight: spacing.md },
  retryText: { ...typography.body, fontWeight: '600', textDecorationLine: 'underline' },
});
