import { Pressable as RNPressable, PressableProps, Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

export function Pressable({ onPress, ...props }: PressableProps) {
  const handlePress: PressableProps['onPress'] = (e) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onPress?.(e);
  };
  return <RNPressable onPress={handlePress} {...props} />;
}
