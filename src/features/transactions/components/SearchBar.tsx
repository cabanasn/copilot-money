import { View, TextInput, StyleSheet } from 'react-native';
import { Text, Pressable } from '../../../components/ui';
import { useTheme } from '../../../hooks/useTheme';
import { Typography, FontSize } from '../../../theme/typography';

// ─── Props ────────────────────────────────────────────────────────────────────

interface SearchBarProps {
  onQueryChange: (q: string) => void;
  activeFilterCount: number;
  onFilterPress: () => void;
}

// ─── SearchBar ────────────────────────────────────────────────────────────────

export function SearchBar({ onQueryChange, activeFilterCount, onFilterPress }: SearchBarProps) {
  const colors = useTheme();
  const hasFilter = activeFilterCount > 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.cardBg }]}>
      {/* Search icon */}
      <Text style={[styles.icon, { color: colors.textMuted }]}>🔍</Text>

      {/* Uncontrolled TextInput — no value prop */}
      <TextInput
        style={[styles.input, { color: colors.textStrong }]}
        placeholder="Search"
        placeholderTextColor={colors.textMuted}
        defaultValue=""
        onChangeText={onQueryChange}
        returnKeyType="search"
        autoCorrect={false}
        autoCapitalize="none"
      />

      {/* Filter button */}
      <Pressable testID="filter-button" onPress={onFilterPress} style={styles.filterBtn}>
        <Text style={[styles.filterIcon, { color: hasFilter ? colors.headerBg : colors.text }]}>
          ⊟
        </Text>
        {hasFilter && (
          <View
            testID="filter-badge"
            style={[styles.badge, { backgroundColor: colors.headerBg }]}
          >
            <Text style={[styles.badgeText, { color: colors.textOnColor }]}>{activeFilterCount}</Text>
          </View>
        )}
      </Pressable>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginHorizontal: 16,
    marginBottom: 8,
    gap: 8,
  },
  icon: {
    fontSize: FontSize.base,
  },
  input: {
    flex: 1,
    fontSize: FontSize.base,
    fontFamily: Typography.regular,
    padding: 0,
  },
  filterBtn: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterIcon: {
    fontSize: FontSize.lg,
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -4,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    fontSize: 10,
    fontFamily: Typography.semibold,
  },
});
