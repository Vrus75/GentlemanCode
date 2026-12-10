import { Text as RNText, TextProps } from 'react-native';

import { Palette, TypeScale } from '@/constants/theme';

type Variant = keyof typeof TypeScale;

export function Text({ variant = 'body', color = Palette.ink, style, ...props }: TextProps & { variant?: Variant; color?: string }) {
  return <RNText {...props} style={[TypeScale[variant], { color }, style]} />;
}
