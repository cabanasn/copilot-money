// src/features/transactions/components/CategoryFilterSheet.tsx
import { forwardRef, memo, useEffect, useState } from 'react';
import { BackHandler, View, StyleSheet } from 'react-native';
import { Text, Pressable } from '../../../components/ui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  BottomSheetModal,
  BottomSheetView,
  BottomSheetBackdrop,
  type BottomSheetBackdropProps,
} from '@gorhom/bottom-sheet';
import { useTheme } from '../../../hooks/useTheme';
import { Typography, FontSize } from '../../../theme/typography';
import type { Category } from '../../../types';

// ─── CategoryTile ─────────────────────────────────────────────────────────────

interface CategoryTileProps {
  category: Category;
  selected: boolean;
  onToggle: (id: string) => void;
}

const CategoryTile = memo(function CategoryTile({ category, selected, onToggle }: CategoryTileProps) {
  const colors = useTheme();
  const tileBg = selected ? category.color + '22' : colors.cardBg;
  const borderColor = selected ? category.color : 'transparent';

  return (
    <Pressable
      testID={`category-tile-${category.id}`}
      style={[styles.tile, { backgroundColor: tileBg, borderColor }]}
      onPress={() => onToggle(category.id)}
    >
      <Text style={styles.tileEmoji}>{category.emoji}</Text>
      <Text style={[styles.tileName, { color: colors.textStrong }]} numberOfLines={1}>
        {category.name}
      </Text>
    </Pressable>
  );
});

// ─── CategoryFilterSheet ──────────────────────────────────────────────────────

interface CategoryFilterSheetProps {
  categories: Category[];
  selectedCategories: Set<string>;
  onToggle: (categoryId: string) => void;
  onClear: () => void;
}

const SNAP_POINTS = ['55%'];

const renderBackdrop = (props: BottomSheetBackdropProps) => (
  <BottomSheetBackdrop {...props} appearsOnIndex={0} disappearsOnIndex={-1} />
);

export const CategoryFilterSheet = forwardRef<
  InstanceType<typeof BottomSheetModal>,
  CategoryFilterSheetProps
>(function CategoryFilterSheet({ categories, selectedCategories, onToggle, onClear }, ref) {
  const colors = useTheme();
  const insets = useSafeAreaInsets();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      (ref as React.RefObject<InstanceType<typeof BottomSheetModal>>).current?.dismiss();
      return true;
    });
    return () => sub.remove();
  }, [isOpen, ref]);

  const hasSelection = selectedCategories.size > 0;

  return (
    <BottomSheetModal
      ref={ref}
      snapPoints={SNAP_POINTS}
      backdropComponent={renderBackdrop}
      backgroundStyle={{ backgroundColor: colors.background }}
      handleIndicatorStyle={{ backgroundColor: colors.text }}
      onChange={(index) => setIsOpen(index >= 0)}
    >
      <BottomSheetView style={[styles.sheetContent, { paddingBottom: insets.bottom + 16 }]}>
        {/* Header */}
        <View style={styles.sheetHeader}>
          <Text style={[styles.sheetTitle, { color: colors.textStrong }]}>Filter by Category</Text>
          <Pressable
            onPress={onClear}
            disabled={!hasSelection}
            style={{ opacity: hasSelection ? 1 : 0.4 }}
          >
            <Text style={[styles.clearAll, { color: colors.headerBg }]}>Clear all</Text>
          </Pressable>
        </View>

        {/* Category grid */}
        <View style={styles.grid}>
          {categories.map(cat => (
            <CategoryTile
              key={cat.id}
              category={cat}
              selected={selectedCategories.has(cat.id)}
              onToggle={onToggle}
            />
          ))}
        </View>
      </BottomSheetView>
    </BottomSheetModal>
  );
});

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  sheetContent: {
    paddingHorizontal: 16,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  sheetTitle: {
    fontSize: FontSize.md,
    fontFamily: Typography.semibold,
  },
  clearAll: {
    fontSize: FontSize.base,
    fontFamily: Typography.medium,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 10,
    borderWidth: 1,
    paddingVertical: 8,
    paddingHorizontal: 10,
    width: '47%',
  },
  tileEmoji: {
    fontSize: FontSize.md,
  },
  tileName: {
    fontSize: FontSize.sm,
    fontFamily: Typography.medium,
    flex: 1,
  },
});
