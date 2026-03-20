import { useRef, useEffect } from 'react';
import {
  View, Text, Pressable, StyleSheet,
  useWindowDimensions, PanResponder,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../../hooks/useTheme';
import { Tab } from '../../types';
import { Typography, FontSize } from '../../theme/typography';

const ANIMATION_DURATION = 250;
const SWIPE_THRESHOLD = 50;

interface TabBarProps {
  tabs: Tab[];
  activeTabId: string;
  onTabPress: (id: string) => void;
}

function computeRowTranslateX(
  index: number,
  tabWidth: number,
  screenWidth: number,
  totalRowWidth: number
): number {
  const ideal = (screenWidth - tabWidth) / 2 - index * tabWidth;
  return Math.min(0, Math.max(-(totalRowWidth - screenWidth), ideal));
}

export function TabBar({ tabs, activeTabId, onTabPress }: TabBarProps) {
  const { width: screenWidth } = useWindowDimensions();
  const colors = useTheme();

  const tabWidth = screenWidth / 4;
  const totalRowWidth = tabs.length * tabWidth;

  // Derive positional index — all animation math stays index-based internally
  const activeIndex = tabs.findIndex(t => t.id === activeTabId);

  const rowTranslateX = useSharedValue(
    computeRowTranslateX(activeIndex, tabWidth, screenWidth, totalRowWidth)
  );
  const pillX = useSharedValue(activeIndex * tabWidth + 2);

  useEffect(() => {
    rowTranslateX.value = withTiming(
      computeRowTranslateX(activeIndex, tabWidth, screenWidth, totalRowWidth),
      { duration: ANIMATION_DURATION }
    );
    pillX.value = withTiming(activeIndex * tabWidth + 2, { duration: ANIMATION_DURATION });
  }, [activeIndex, tabWidth, screenWidth, totalRowWidth]);

  // Refs so PanResponder (created once) always sees current values
  const activeIndexRef = useRef(activeIndex);
  const onTabPressRef = useRef(onTabPress);
  const tabsRef = useRef(tabs);
  activeIndexRef.current = activeIndex;
  onTabPressRef.current = onTabPress;
  tabsRef.current = tabs;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, { dx, dy }) =>
        Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.5,
      onPanResponderRelease: (_, { dx, vx }) => {
        const current = activeIndexRef.current;
        const count = tabsRef.current.length;
        // Navigate by position, emit corresponding tab ID
        if ((dx < -SWIPE_THRESHOLD || vx < -0.5) && current < count - 1) {
          onTabPressRef.current(tabsRef.current[current + 1].id);
        } else if ((dx > SWIPE_THRESHOLD || vx > 0.5) && current > 0) {
          onTabPressRef.current(tabsRef.current[current - 1].id);
        }
      },
    })
  ).current;

  const rowAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: rowTranslateX.value }],
  }));

  const pillAnimatedStyle = useAnimatedStyle(() => ({
    left: pillX.value,
  }));

  function getTextColor(index: number): string {
    if (index === activeIndex) return colors.activeTabText;
    if (Math.abs(index - activeIndex) <= 1) return colors.inactiveTabText;
    return colors.overflowTabText;
  }

  return (
    <View
      style={[styles.stripContainer, { backgroundColor: colors.headerBg }]}
      {...panResponder.panHandlers}
    >
      <Animated.View style={[styles.row, { width: totalRowWidth }, rowAnimatedStyle]}>
        <Animated.View
          style={[
            styles.pill,
            { width: tabWidth - 4, backgroundColor: colors.activeTabBg },
            pillAnimatedStyle,
          ]}
        />
        {tabs.map((tab, index) => (
          <Pressable
            key={tab.id}
            style={[styles.tab, { width: tabWidth }]}
            onPress={() => onTabPress(tab.id)}
            testID={`tab-${tab.id}`}
          >
            <Text
              style={[styles.label, { color: getTextColor(index) }]}
              numberOfLines={1}
            >
              {tab.label}
            </Text>
          </Pressable>
        ))}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  stripContainer: { height: 52, paddingBottom: 8, overflow: 'hidden' },
  row: { flexDirection: 'row', height: 44, position: 'relative' },
  pill: { position: 'absolute', height: 32, top: 6, borderRadius: 16 },
  tab: { height: 44, alignItems: 'center', justifyContent: 'center', zIndex: 1 },
  label: { fontSize: FontSize.sm, fontFamily: Typography.bold },
});
