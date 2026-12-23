import { StyleSheet, Text } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { colors, radius, spacing, typography } from '@/theme';

type ErrorBannerProps = { message: string };

export function ErrorBanner({ message }: ErrorBannerProps) {
  return (
    <Animated.View entering={FadeIn.duration(200)} style={styles.banner}>
      <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.message}>
        {message}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  banner: { padding: spacing.md, borderRadius: radius.sm, backgroundColor: colors.dangerSurface },
  message: { ...typography.caption, color: colors.danger },
});
