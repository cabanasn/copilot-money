import { renderHook } from '@testing-library/react-native';
import { useShimmer } from '../useShimmer';

// Reanimated's jest mock stubs out the animation engine.
// The hook must return shimmerStyle without throwing.
jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  useSharedValue: (init: number) => ({ value: init }),
  useAnimatedStyle: (fn: () => object) => fn(),
  withTiming: (val: number) => val,
  withRepeat: (val: number) => val,
}));

describe('useShimmer', () => {
  it('returns shimmerStyle without throwing', () => {
    const { result } = renderHook(() => useShimmer());
    expect(result.current.shimmerStyle).toBeDefined();
  });
});
