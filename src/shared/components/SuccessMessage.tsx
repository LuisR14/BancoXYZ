import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { colors, spacing, typography } from '@/theme';

type SuccessMessageProps = { title: string };

export function SuccessMessage({ title }: SuccessMessageProps) {
  return (
    <View style={styles.container}>
      <Animated.View entering={ZoomIn.springify()} style={styles.icon}>
        <Ionicons name="checkmark" size={44} color={colors.onPrimary} />
      </Animated.View>
      <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.title}>
        {title}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: spacing.lg },
  icon: {
    width: 80,
    height: 80,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 40,
    backgroundColor: colors.success,
  },
  title: { ...typography.subtitle, textAlign: 'center', color: colors.text },
});
