// src/features/investments/components/SortPicker.tsx
import { forwardRef, useImperativeHandle, useRef } from 'react';
import { StyleSheet } from 'react-native';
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
import { type SortMode, type SortDir, DEFAULT_DIRS } from '../utils';

// ─── Types ────────────────────────────────────────────────────────────────────

export type SortPickerRef = { present: () => void };

interface SortPickerProps {
  activeMode: SortMode;
  activeDir: SortDir;
  onSelect: (mode: SortMode, dir: SortDir) => void;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const SNAP_POINTS = ['35%'];

const ROWS: { mode: SortMode; label: string }[] = [
  { mode: 'lastPrice',    label: 'Last Price'   },
  { mode: 'equity',       label: 'Your Equity'  },
  { mode: 'dayChangePct', label: 'Day Change %' },
  { mode: 'name',         label: 'Name'         },
];

const renderBackdrop = (props: BottomSheetBackdropProps) => (
  <BottomSheetBackdrop {...props} appearsOnIndex={0} disappearsOnIndex={-1} />
);

// ─── SortPicker ───────────────────────────────────────────────────────────────

export const SortPicker = forwardRef<SortPickerRef, SortPickerProps>(
  function SortPicker({ activeMode, activeDir, onSelect }, ref) {
    const bottomSheetRef = useRef<BottomSheetModal>(null);
    const colors = useTheme();
    const insets = useSafeAreaInsets();

    useImperativeHandle(ref, () => ({
      present: () => bottomSheetRef.current?.present(),
    }));

    function handleRowPress(mode: SortMode) {
      let dir: SortDir;
      if (mode === activeMode) {
        // Toggle direction on the active row
        dir = activeDir === 'asc' ? 'desc' : 'asc';
      } else {
        // Switch to the new mode at its default direction
        dir = DEFAULT_DIRS[mode];
      }
      onSelect(mode, dir);
      bottomSheetRef.current?.dismiss();
    }

    return (
      <BottomSheetModal
        ref={bottomSheetRef}
        snapPoints={SNAP_POINTS}
        backdropComponent={renderBackdrop}
        backgroundStyle={{ backgroundColor: colors.background }}
        handleIndicatorStyle={{ backgroundColor: colors.text }}
      >
        <BottomSheetView style={[styles.content, { paddingBottom: insets.bottom + 8 }]}>
          <Text style={[styles.title, { color: colors.textStrong }]}>Sort by</Text>

          {ROWS.map(({ mode, label }) => {
            const isActive = mode === activeMode;
            const arrow = activeDir === 'asc' ? '↑' : '↓';

            return (
              <Pressable
                key={mode}
                style={styles.row}
                onPress={() => handleRowPress(mode)}
                testID={`sort-option-${mode}`}
              >
                <Text style={[styles.label, { color: isActive ? colors.textStrong : colors.text }]}>
                  {label}
                </Text>
                {isActive && (
                  <Text style={[styles.arrow, { color: colors.textStrong }]}>{arrow}</Text>
                )}
              </Pressable>
            );
          })}
        </BottomSheetView>
      </BottomSheetModal>
    );
  }
);

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 16,
    paddingTop: 4,
  },
  title: {
    fontSize: FontSize.md,
    fontFamily: Typography.semibold,
    marginBottom: 4,
    paddingVertical: 8,
  },
  row: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    fontSize: FontSize.md,
    fontFamily: Typography.regular,
  },
  arrow: {
    fontSize: FontSize.lg,
    fontFamily: Typography.medium,
  },
});
