import { ReactNode } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';

import { Palette, Radius, Spacing } from '@/constants/theme';

import { Text } from './text';

/** Bloc de contenu. `accent` dessine un filet vertical de couleur à gauche (statut). */
export function Section({ title, children, accent, style, testID }: { title?: string; children: ReactNode; accent?: string; style?: ViewStyle; testID?: string }) {
  return (
    <View testID={testID} style={[styles.box, accent ? { borderLeftColor: accent, borderLeftWidth: 3 } : null, style]}>
      {title ? (
        <Text variant="subtitle" style={styles.title}>
          {title}
        </Text>
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: Palette.paper,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Palette.linen,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  title: { marginBottom: -Spacing.xs },
});
