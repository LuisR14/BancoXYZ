import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { colors, radius, spacing, typography } from '@/theme';

type ButtonProps = {
  title: string;
  onPress: () => void;
  isLoading?: boolean;
  variant?: 'primary' | 'secondary';
};

const PRESS_DURATION_MS = 120;

export function Button({ title, onPress, isLoading = false, variant = 'primary' }: ButtonProps) {
  const isSecondary = variant === 'secondary';
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={title}
        accessibilityState={{ busy: isLoading }}
        disabled={isLoading}
        onPress={onPress}
        onPressIn={() => scale.set(withTiming(0.97, { duration: PRESS_DURATION_MS }))}
        onPressOut={() => scale.set(withTiming(1, { duration: PRESS_DURATION_MS }))}
        style={[styles.button, isSecondary && styles.buttonSecondary]}
      >
        {isLoading ? (
          <ActivityIndicator color={isSecondary ? colors.primary : colors.onPrimary} />
        ) : (
          <Text style={[styles.title, isSecondary && styles.titleSecondary]}>{title}</Text>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  buttonSecondary: { borderWidth: 1.5, borderColor: colors.primary, backgroundColor: colors.surface },
  title: { ...typography.body, fontWeight: '600', color: colors.onPrimary },
  titleSecondary: { color: colors.primary },
});
