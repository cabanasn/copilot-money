import { forwardRef, useEffect, useState } from 'react';
import { BackHandler, StyleSheet } from 'react-native';
import { Text, Pressable } from '../../components/ui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  BottomSheetModal,
  BottomSheetView,
  BottomSheetBackdrop,
  type BottomSheetBackdropProps,
} from '@gorhom/bottom-sheet';
import { useTheme } from '../../hooks/useTheme';
import { FontSize } from '../../theme/typography';
import { useSettings } from '../../stores/SettingsContext';

const SNAP_POINTS = ['35%'];

const renderBackdrop = (props: BottomSheetBackdropProps) => (
  <BottomSheetBackdrop {...props} appearsOnIndex={0} disappearsOnIndex={-1} />
);

const OPTIONS: { label: string; value: 'light' | 'dark' | 'system' }[] = [
  { label: 'Light',  value: 'light'  },
  { label: 'Dark',   value: 'dark'   },
  { label: 'System', value: 'system' },
];

export const DarkModePicker = forwardRef<InstanceType<typeof BottomSheetModal>>((_, ref) => {
  const colors = useTheme();
  const { themePreference, setThemePreference } = useSettings();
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

  function handleSelect(value: 'light' | 'dark' | 'system') {
    setThemePreference(value);
    (ref as React.RefObject<InstanceType<typeof BottomSheetModal>>).current?.dismiss();
  }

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
      <BottomSheetView>
        {OPTIONS.map(({ label, value }) => (
          <Pressable
            key={value}
            style={styles.row}
            onPress={() => handleSelect(value)}
            testID={`theme-option-${value}`}
          >
            <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
            {themePreference === value && (
              <Text style={[styles.checkmark, { color: colors.headerBg }]}>✓</Text>
            )}
          </Pressable>
        ))}
      </BottomSheetView>
    </BottomSheetModal>
  );
});

const styles = StyleSheet.create({
  row: {
    height: 52,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: { fontSize: FontSize.md },
  checkmark: { fontSize: FontSize.lg, fontWeight: '600' },
});
