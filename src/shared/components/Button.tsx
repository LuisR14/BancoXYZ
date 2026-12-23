import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { colors, radius, spacing, typography } from '@/theme';

type ButtonProps = {
  title: string;
  onPress: () => void;
  isLoading?: boolean;
};

const PRESS_DURATION_MS = 120;

export function Button({ title, onPress, isLoading = false }: ButtonProps) {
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
        style={styles.button}
      >
        {isLoading ? (
          <ActivityIndicator color={colors.onPrimary} />
        ) : (
          <Text style={styles.title}>{title}</Text>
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
  title: { ...typography.body, fontWeight: '600', color: colors.onPrimary },
});
