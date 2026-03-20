import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { Typography, FontSize } from '../../theme/typography';

interface HeaderProps {
  onSettingsPress?: () => void;
  onChatPress?: () => void;
}

export function Header({ onSettingsPress, onChatPress }: HeaderProps) {
  const insets = useSafeAreaInsets();
  const colors = useTheme();

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.headerBg, paddingTop: insets.top + 16 },
      ]}
    >
      <Pressable
        onPress={onSettingsPress}
        style={styles.iconButton}
        testID="settings-button"
      >
        <Ionicons name="settings-sharp" size={22} color={colors.iconColor} />
      </Pressable>

      <Text style={[styles.title, { color: colors.textOnColor }]}>Copilot</Text>

      <Pressable
        onPress={onChatPress}
        style={styles.iconButton}
        testID="chat-button"
      >
        <Ionicons name="chatbubble-sharp" size={22} color={colors.iconColor} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 18,
    paddingHorizontal: 20,
  },
  iconButton: {
    width: 40,
    alignItems: 'center',
  },
  title: {
    fontSize: FontSize.xl,
    fontWeight: 'bold',
    fontFamily: Typography.bold,
  },
});
