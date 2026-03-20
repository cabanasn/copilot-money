import { useEffect } from 'react';
import {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import type { AnimatedStyle } from 'react-native-reanimated';

export function useShimmer(): { shimmerStyle: AnimatedStyle } {
  const opacity = useSharedValue(0.3);

  useEffect(() => {
    opacity.value = withRepeat(withTiming(0.8, { duration: 800 }), -1, true);
  }, [opacity]);

  const shimmerStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return { shimmerStyle };
}
