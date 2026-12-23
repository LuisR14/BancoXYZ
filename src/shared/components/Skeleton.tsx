import type { DimensionValue } from 'react-native';
import Animated from 'react-native-reanimated';

import { radius } from '@/theme';

type SkeletonProps = { width: DimensionValue; height: number; color: string };

const pulse = { from: { opacity: 0.35 }, to: { opacity: 0.8 } };

/** Pulsing placeholder shown while content loads. */
export function Skeleton({ width, height, color }: SkeletonProps) {
  return (
    <Animated.View
      style={{
        width,
        height,
        borderRadius: radius.sm,
        backgroundColor: color,
        animationName: pulse,
        animationDuration: '800ms',
        animationIterationCount: 'infinite',
        animationDirection: 'alternate',
      }}
    />
  );
}
