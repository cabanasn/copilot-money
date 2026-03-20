import React from 'react';
import { View } from 'react-native';

export const LineChart = ({ testID }: { testID?: string }) => (
  <View testID={testID ?? 'line-chart'} />
);
