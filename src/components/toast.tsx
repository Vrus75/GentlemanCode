import { useEffect, useState } from 'react';
import { Animated, StyleSheet } from 'react-native';

import { Palette, Radius, Spacing } from '@/constants/theme';

import { Text } from './text';

/** Confirmation éphémère après une action (points gagnés, erreur). */
export function Toast({ message, tone = 'success', onHide }: { message: string | null; tone?: 'success' | 'error'; onHide: () => void }) {
  const [opacity] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!message) return;
    opacity.setValue(0);
    Animated.sequence([
      Animated.timing(opacity, { toValue: 1, duration: 180, useNativeDriver: true }),
      Animated.delay(1600),
      Animated.timing(opacity, { toValue: 0, duration: 220, useNativeDriver: true }),
    ]).start(() => onHide());
  }, [message, opacity, onHide]);
  if (!message) return null;
  return (
    <Animated.View pointerEvents="none" style={[styles.toast, { opacity, backgroundColor: tone === 'success' ? Palette.ink : Palette.error }]} accessibilityLiveRegion="polite">
      <Text variant="bodyStrong" color={tone === 'success' ? Palette.brassLight : Palette.paper}>
        {message}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    bottom: 96,
    alignSelf: 'center',
    paddingVertical: Spacing.sm + 4,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.pill,
  },
});
