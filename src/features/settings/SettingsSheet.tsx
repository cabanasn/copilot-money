import { forwardRef, useEffect, useRef, useState } from 'react';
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
import { DarkModePicker } from './DarkModePicker';
import { AppSectionsList } from './AppSectionsList';

const SNAP_POINTS = ['50%'];

const renderBackdrop = (props: BottomSheetBackdropProps) => (
  <BottomSheetBackdrop {...props} appearsOnIndex={0} disappearsOnIndex={-1} />
);

const THEME_LABELS = {
  light: 'Light',
  dark: 'Dark',
  system: 'System',
} as const;

export const SettingsSheet = forwardRef<BottomSheetModal>((_, ref) => {
  const colors = useTheme();
  const { tabOrder, themePreference } = useSettings();
  const insets = useSafeAreaInsets();

  const darkModeSheetRef = useRef<BottomSheetModal>(null);
  const appSectionsSheetRef = useRef<BottomSheetModal>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      (ref as React.RefObject<BottomSheetModal>).current?.dismiss();
      return true;
    });
    return () => sub.remove();
  }, [isOpen, ref]);

  return (
    <>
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
          <Text style={[styles.sectionHeader, { color: colors.text }]}>
            APPEARANCE
          </Text>

          <Pressable
            style={styles.row}
            onPress={() => darkModeSheetRef.current?.present()}
            testID="dark-mode-row"
          >
            <Text style={[styles.rowLabel, { color: colors.text }]}>
              Dark mode
            </Text>
            <Text style={[styles.rowSecondary, { color: colors.text }]}>
              {THEME_LABELS[themePreference]} ›
            </Text>
          </Pressable>

          <Pressable
            style={styles.row}
            onPress={() => appSectionsSheetRef.current?.present()}
            testID="app-sections-row"
          >
            <Text style={[styles.rowLabel, { color: colors.text }]}>
              App sections
            </Text>
            <Text style={[styles.rowSecondary, { color: colors.text }]}>
              {tabOrder.length} sections ›
            </Text>
          </Pressable>
        </BottomSheetView>
      </BottomSheetModal>

      <DarkModePicker ref={darkModeSheetRef} />
      <AppSectionsList ref={appSectionsSheetRef} />
    </>
  );
});

const styles = StyleSheet.create({
  container: { flex: 1 },
  sectionHeader: {
    fontSize: FontSize.xs,
    fontWeight: '600',
    opacity: 0.6,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  row: {
    height: 52,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowLabel: { fontSize: FontSize.md },
  rowSecondary: { fontSize: FontSize.base, opacity: 0.5 },
});
