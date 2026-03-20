import React, { forwardRef, useCallback, useEffect, useState, memo } from 'react';
import { BackHandler, View, Pressable, StyleSheet } from 'react-native';
import { Text } from '../../components/ui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  BottomSheetModal,
  BottomSheetView,
  BottomSheetBackdrop,
  type BottomSheetBackdropProps,
} from '@gorhom/bottom-sheet';
import DraggableFlatList, {
  RenderItemParams,
} from 'react-native-draggable-flatlist';
import { useTheme } from '../../hooks/useTheme';
import { FontSize } from '../../theme/typography';
import { useSettings } from '../../stores/SettingsContext';
import { TABS, Tab } from '../../types';

const SNAP_POINTS = ['70%'];

const renderBackdrop = (props: BottomSheetBackdropProps) => (
  <BottomSheetBackdrop {...props} appearsOnIndex={0} disappearsOnIndex={-1} />
);

interface SectionRowProps {
  tab: Tab;
  drag: () => void;
  isActive: boolean;
}

// Memoized to prevent all 8 rows re-rendering on every drag event
const SectionRow = memo(function SectionRow({ tab, drag, isActive }: SectionRowProps) {
  const colors = useTheme();
  return (
    <Pressable
      onPressIn={drag}
      style={[styles.row, isActive && styles.rowActive]}
      testID={`section-row-${tab.id}`}
    >
      <View style={styles.rowLeft}>
        <Text style={[styles.handle, { color: colors.text }]}>≡</Text>
        <Text style={[styles.label, { color: colors.text }]}>{tab.label}</Text>
      </View>
      {tab.id === 'dashboard' && (
        <Text style={styles.homeIcon}>🏠</Text>
      )}
    </Pressable>
  );
});

export const AppSectionsList = forwardRef<React.ComponentRef<typeof BottomSheetModal>>((_, ref) => {
  const colors = useTheme();
  const { tabOrder, setTabOrder } = useSettings();
  const insets = useSafeAreaInsets();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      (ref as React.RefObject<React.ComponentRef<typeof BottomSheetModal>>).current?.dismiss();
      return true;
    });
    return () => sub.remove();
  }, [isOpen, ref]);

  // Non-null assertion safe: SettingsContext filters stale IDs on mount
  const orderedTabs = React.useMemo(
    () => tabOrder.map(id => TABS.find(t => t.id === id)!),
    [tabOrder]
  );

  const renderItem = useCallback(
    ({ item, drag, isActive }: RenderItemParams<Tab>) => (
      <SectionRow tab={item} drag={drag} isActive={isActive} />
    ),
    []
  );

  const handleDragEnd = useCallback(
    ({ data }: { data: Tab[] }) => setTabOrder(data.map(t => t.id)),
    [setTabOrder]
  );

  return (
    <BottomSheetModal
      ref={ref}
      snapPoints={SNAP_POINTS}
      bottomInset={insets.bottom}
      backdropComponent={renderBackdrop}
      backgroundStyle={{ backgroundColor: colors.background }}
      handleIndicatorStyle={{ backgroundColor: colors.text }}
      onChange={(index) => setIsOpen(index >= 0)}
    >
      <BottomSheetView style={styles.container}>
        <DraggableFlatList
          data={orderedTabs}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          onDragEnd={handleDragEnd}
          containerStyle={styles.list}
        />
      </BottomSheetView>
    </BottomSheetModal>
  );
});

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { flex: 1 },
  row: {
    height: 52,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowActive: { opacity: 0.8 },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  handle: { fontSize: FontSize.lg, opacity: 0.5 },
  label: { fontSize: FontSize.md },
  homeIcon: { fontSize: FontSize.base },
});
