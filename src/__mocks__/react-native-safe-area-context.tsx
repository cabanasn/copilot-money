import React from 'react';

const MOCK_INSETS = { top: 0, right: 0, bottom: 0, left: 0 };
const MOCK_FRAME = { x: 0, y: 0, width: 320, height: 640 };

export const useSafeAreaInsets = () => MOCK_INSETS;
export const useSafeAreaFrame = () => MOCK_FRAME;
export const SafeAreaProvider = ({ children }: { children: React.ReactNode }) => <>{children}</>;
export const SafeAreaView = ({ children }: { children: React.ReactNode }) => <>{children}</>;
export const initialWindowMetrics = {
  frame: MOCK_FRAME,
  insets: MOCK_INSETS,
};
