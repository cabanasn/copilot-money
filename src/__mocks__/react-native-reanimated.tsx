// Minimal Jest mock for react-native-reanimated.
// Avoids loading the native Worklets module which fails in the Jest environment.
import { View, Text, Image, ScrollView } from 'react-native';

const NOOP = () => {};

const Animated = {
  View,
  Text,
  Image,
  ScrollView,
  createAnimatedComponent: (Component: any) => Component,
};

export default Animated;

export const useSharedValue = (init: any) => ({ value: init, get: () => init, set: NOOP });
export const useAnimatedStyle = (fn: () => any) => fn();
export const useAnimatedProps = (fn: () => any) => fn();
export const useDerivedValue = (fn: () => any) => ({ value: fn() });
export const useAnimatedScrollHandler = () => NOOP;
export const useAnimatedRef = () => ({ current: null });
export const useAnimatedReaction = NOOP;
export const useAnimatedGestureHandler = () => ({});
export const useReducedMotion = () => false;

export const withTiming = (toValue: any) => toValue;
export const withSpring = (toValue: any) => toValue;
export const withDecay = (_config: any) => 0;
export const withDelay = (_delay: number, animation: any) => animation;
export const withSequence = (..._animations: any[]) => 0;
export const withRepeat = (animation: any) => animation;
export const cancelAnimation = NOOP;
export const runOnJS = (fn: (...args: any[]) => any) => fn;
export const runOnUI = (fn: (...args: any[]) => any) => fn;
export const makeMutable = (init: any) => ({ value: init });
export const interpolate = (_value: number, _input: number[], _output: number[]) => 0;
export const interpolateColor = () => 'rgba(0,0,0,1)';
export const Extrapolation = { CLAMP: 'clamp', EXTEND: 'extend', IDENTITY: 'identity' };
export const createAnimatedComponent = (Component: any) => Component;
export const FadeIn = {};
export const FadeOut = {};
export const FadeInDown = {};
export const FadeOutDown = {};
export const Layout = {};
export const LinearTransition = {};
