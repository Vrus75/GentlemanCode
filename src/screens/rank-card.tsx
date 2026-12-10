import * as Sharing from 'expo-sharing';
import { router } from 'expo-router';
import { ElementRef, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, Share, StyleSheet, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';

import { Button } from '@/components/button';
import { RankCrest } from '@/components/rank-crest';
import { Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { BRAND } from '@/constants/brand';
import { Fonts, Palette, Radius, Spacing } from '@/constants/theme';
import { useApp } from '@/state/app-store';

/** Carte de rang au format story (9:16), partageable sur les réseaux. */
export function RankCardScreen() {
  const { t } = useTranslation();
  const { stats, profile, perform } = useApp();
  const card = useRef<ElementRef<typeof View>>(null);
  const [sharing, setSharing] = useState(false);
  const { rank, ratio } = stats.progress;
  const lastBadge = stats.badges[stats.badges.length - 1];

  const share = async () => {
    setSharing(true);
    const message = t('rankCard.shareMessage', { rank: t(`ranks.${rank.key}`), app: BRAND.name, streak: stats.streak.current, code: profile?.referralCode ?? '' });
    try {
      if (Platform.OS !== 'web' && (await Sharing.isAvailableAsync())) {
        const uri = await captureRef(card, { format: 'png', quality: 1 });
        await Sharing.shareAsync(uri, { dialogTitle: message, mimeType: 'image/png' });
      } else {
        await Share.share({ message });
      }
      await perform({ type: 'share' });
    } catch {
      // partage annulé : aucun point
    } finally {
      setSharing(false);
    }
  };

  return (
    <Screen testID="rank-card-screen">
      <Text variant="title">{t('rankCard.title')}</Text>
      <View ref={card} collapsable={false} style={styles.card} testID="rank-card">
        <Text variant="smallStrong" color={Palette.brass} style={styles.brand}>
          {BRAND.name}
        </Text>
        <RankCrest level={rank.level} ratio={ratio} size={190} light />
        <Text variant="hero" color={Palette.shirt} style={styles.center}>
          {t(`ranks.${rank.key}`)}
        </Text>
        {profile?.displayName ? (
          <Text variant="subtitle" color={Palette.brassLight} style={styles.italic}>
            {profile.displayName}
          </Text>
        ) : null}
        <View style={styles.stats}>
          <View style={styles.statBox}>
            <Text variant="number" color={Palette.shirt}>
              {stats.streak.current}
            </Text>
            <Text variant="small" color={Palette.brassLight}>
              {t('rankCard.streakLabel')}
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.statBox}>
            <Text variant="number" color={Palette.shirt}>
              {stats.points}
            </Text>
            <Text variant="small" color={Palette.brassLight}>
              pts
            </Text>
          </View>
        </View>
        <Text variant="small" color={Palette.brassLight}>
          {t('rankCard.badgeLabel')} : {lastBadge ? t(`badges.${lastBadge}`) : t('rankCard.noBadge')}
        </Text>
        <Text variant="smallStrong" color={Palette.brass}>
          {profile?.referralCode}
        </Text>
      </View>
      <Button testID="share" label={t('rankCard.shareCta')} points={20} loading={sharing} onPress={share} />
      <Button kind="ghost" label={t('common.close')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/progress'))} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 360,
    aspectRatio: 9 / 16,
    backgroundColor: Palette.ink,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Palette.brass,
    padding: Spacing.lg,
    alignItems: 'center',
    justifyContent: 'space-evenly',
  },
  brand: { letterSpacing: 2 },
  center: { textAlign: 'center' },
  italic: { fontFamily: Fonts.displayItalic },
  stats: { flexDirection: 'row', alignItems: 'center', gap: Spacing.lg },
  statBox: { alignItems: 'center' },
  divider: { width: 1, height: 40, backgroundColor: 'rgba(233,220,198,0.3)' },
});
