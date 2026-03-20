import { memo } from 'react';
import { StyleSheet } from 'react-native';
import { Text } from '../../../components/ui';
import { useTheme } from '../../../hooks/useTheme';
import { Typography } from '../../../theme/typography';

interface SectionHeaderProps {
  label: string;
}

export const SectionHeader = memo(function SectionHeader({ label }: SectionHeaderProps) {
  const colors = useTheme();
  return (
    <Text style={[styles.label, { color: colors.textMuted }]}>{label}</Text>
  );
});

const styles = StyleSheet.create({
  label: {
    fontSize: 10,
    fontFamily: Typography.semibold,
    letterSpacing: 0.8,
    paddingTop: 20,
    paddingBottom: 4,
    paddingHorizontal: 16,
  },
});
