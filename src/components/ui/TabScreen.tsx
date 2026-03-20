import { View, StyleSheet } from 'react-native';

interface TabScreenProps {
  isActive: boolean;
  children: React.ReactNode;
}

export function TabScreen({ isActive, children }: TabScreenProps) {
  return (
    <View
      style={[styles.container, !isActive && styles.hidden]}
      pointerEvents={isActive ? 'auto' : 'none'}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  hidden: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0,
  },
});
