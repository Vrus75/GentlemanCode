import { Pressable, StyleSheet, View } from 'react-native';

import { Palette, Radius, Spacing } from '@/constants/theme';

import { Text } from './text';

interface Props {
  label: string;
  description?: string;
  selected: boolean;
  onPress: () => void;
  state?: 'correct' | 'wrong';
  testID?: string;
}

export function Choice({ label, description, selected, onPress, state, testID }: Props) {
  const border = state === 'correct' ? Palette.success : state === 'wrong' ? Palette.error : selected ? Palette.ink : Palette.linen;
  return (
    <Pressable
      testID={testID}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [styles.box, { borderColor: border, borderWidth: selected || state ? 2 : 1 }, pressed && styles.pressed]}>
      <View style={[styles.dot, { borderColor: border }]}>{selected ? <View style={[styles.dotInner, { backgroundColor: border }]} /> : null}</View>
      <View style={styles.texts}>
        <Text variant="bodyStrong">{label}</Text>
        {description ? (
          <Text variant="small" color={Palette.flannel}>
            {description}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Palette.paper,
    borderRadius: Radius.md,
    paddingVertical: 14,
    paddingHorizontal: Spacing.md,
  },
  pressed: { opacity: 0.85 },
  dot: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  dotInner: { width: 10, height: 10, borderRadius: 5 },
  texts: { flex: 1, gap: 2 },
});
