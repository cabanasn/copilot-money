import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { Typography, FontSize } from '../../theme/typography';

interface EmptyStateProps {
  message: string;    // always shown
  title?: string;     // optional heading above message
  subtitle?: string;  // optional secondary line below message
  icon?: string;      // optional emoji rendered above title
}

export function EmptyState({ message, title, subtitle, icon }: EmptyStateProps) {
  const colors = useTheme();

  return (
    <View style={styles.container}>
      {icon && <Text style={styles.icon}>{icon}</Text>}
      {title && (
        <Text style={[styles.title, { color: colors.textStrong }]}>{title}</Text>
      )}
      <Text style={[styles.message, { color: colors.textMuted }]}>{message}</Text>
      {subtitle && (
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>{subtitle}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    paddingHorizontal: 32,
  },
  icon: { fontSize: 48, marginBottom: 16 },
  title: { fontSize: FontSize.lg, fontFamily: Typography.semibold, marginBottom: 8, textAlign: 'center' },
  message: { fontSize: FontSize.base, fontFamily: Typography.regular, textAlign: 'center' },
  subtitle: { fontSize: FontSize.base, fontFamily: Typography.regular, textAlign: 'center', marginTop: 4 },
});
