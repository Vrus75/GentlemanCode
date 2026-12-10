import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { RankCrest } from '@/components/rank-crest';
import { Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { Fonts, Palette, Spacing } from '@/constants/theme';
import { useApp } from '@/state/app-store';

/**
 * Le prix affiché vient de la table app_config (Supabase) : il se change
 * sans publier de nouvelle version. Le paiement (App Store / Google Play,
 * via RevenueCat par exemple) arrivera avec la version des stores.
 */
export function PaywallScreen() {
  const { t, i18n } = useTranslation();
  const { config } = useApp();
  const [notice, setNotice] = useState(false);
  const price = new Intl.NumberFormat(i18n.language === 'en' ? 'en-GB' : 'fr-FR', { style: 'currency', currency: config.subscriptionCurrency }).format(config.subscriptionPrice);
  const benefits = t('paywall.benefits', { returnObjects: true }) as string[];

  return (
    <Screen background={Palette.ink} testID="paywall-screen">
      <View style={styles.hero}>
        <RankCrest level={4} ratio={1} size={120} light />
        <Text variant="hero" color={Palette.shirt}>
          {t('paywall.title')}
        </Text>
        <Text variant="subtitle" color={Palette.brassLight} style={styles.italic}>
          {t('paywall.subtitle')}
        </Text>
      </View>
      <Text variant="title" color={Palette.brass} style={styles.center} testID="paywall-price">
        {t('paywall.perMonth', { price })}
      </Text>
      <View style={styles.list}>
        {benefits.map((b) => (
          <View key={b} style={styles.item}>
            <View style={styles.bullet} />
            <Text color={Palette.shirt} style={styles.flex}>
              {b}
            </Text>
          </View>
        ))}
      </View>
      <Text variant="small" color={Palette.brassLight}>
        {t('paywall.honor')}
      </Text>
      <Button testID="subscribe" label={t('paywall.subscribe')} onPress={() => setNotice(true)} />
      {notice ? (
        <Text variant="small" color={Palette.brassLight} style={styles.center} testID="paywall-notice">
          {t('paywall.comingSoon')}
        </Text>
      ) : null}
      <Button kind="ghost" label={t('paywall.later')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  hero: { alignItems: 'center', gap: Spacing.sm, paddingTop: Spacing.lg },
  italic: { fontFamily: Fonts.displayItalic, textAlign: 'center' },
  center: { textAlign: 'center' },
  list: { gap: Spacing.md },
  item: { flexDirection: 'row', gap: Spacing.md, alignItems: 'flex-start' },
  bullet: { width: 8, height: 8, marginTop: 9, backgroundColor: Palette.brass, transform: [{ rotate: '45deg' }] },
});
