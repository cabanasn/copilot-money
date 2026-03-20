import React from 'react';
import { Text } from 'react-native';

const createIconSet = () => {
  const Icon = ({ name, size, color, testID }: { name?: string; size?: number; color?: string; testID?: string }) =>
    <Text testID={testID}>{name}</Text>;
  return Icon;
};

export const Ionicons = createIconSet();
export const MaterialIcons = createIconSet();
export const FontAwesome = createIconSet();
export const FontAwesome5 = createIconSet();
export const AntDesign = createIconSet();
export const Entypo = createIconSet();
export const Feather = createIconSet();
export const MaterialCommunityIcons = createIconSet();
export const SimpleLineIcons = createIconSet();
export const Octicons = createIconSet();
export const Zocial = createIconSet();
export const EvilIcons = createIconSet();
export const Foundation = createIconSet();

export default {
  Ionicons,
  MaterialIcons,
  FontAwesome,
  FontAwesome5,
  AntDesign,
  Entypo,
  Feather,
  MaterialCommunityIcons,
  SimpleLineIcons,
  Octicons,
  Zocial,
  EvilIcons,
  Foundation,
};
