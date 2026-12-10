import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { Palette, Radius, Spacing } from '@/constants/theme';

import { Text } from './text';

type Kind = 'primary' | 'secondary' | 'ghost';

interface Props {
  label: string;
  onPress?: () => void;
  kind?: Kind;
  disabled?: boolean;
  loading?: boolean;
  /** Points affichés à droite du libellé, ex. 25 */
  points?: number;
  testID?: string;
}

export function Button({ label, onPress, kind = 'primary', disabled, loading, points, testID }: Props) {
  const palette = KINDS[kind];
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: palette.bg, borderColor: palette.border },
        (disabled || loading) && styles.disabled,
        pressed && styles.pressed,
      ]}>
      {loading ? (
        <ActivityIndicator color={palette.fg} />
      ) : (
        <View style={styles.row}>
          <Text variant="bodyStrong" color={palette.fg}>
            {label}
          </Text>
          {points ? (
            <View style={[styles.points, { borderColor: palette.pointsBorder }]}>
              <Text variant="smallStrong" color={palette.points}>
                +{points}
              </Text>
            </View>
          ) : null}
        </View>
      )}
    </Pressable>
  );
}

const KINDS: Record<Kind, { bg: string; fg: string; border: string; points: string; pointsBorder: string }> = {
  primary: { bg: Palette.oxblood, fg: Palette.paper, border: Palette.oxblood, points: Palette.brassLight, pointsBorder: 'rgba(233,220,198,0.5)' },
  secondary: { bg: Palette.paper, fg: Palette.ink, border: Palette.ink, points: Palette.oxblood, pointsBorder: Palette.linen },
  ghost: { bg: 'transparent', fg: Palette.flannel, border: 'transparent', points: Palette.flannel, pointsBorder: Palette.linen },
};

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  points: { borderWidth: 1, borderRadius: Radius.pill, paddingHorizontal: 8, paddingVertical: 1 },
  disabled: { opacity: 0.45 },
  pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
});
