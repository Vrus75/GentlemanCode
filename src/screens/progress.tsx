import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { PillarRadar } from '@/components/pillar-radar';
import { ProgressBar } from '@/components/progress-bar';
import { RankCrest } from '@/components/rank-crest';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { Text } from '@/components/text';
import { Palette, Radius, Spacing } from '@/constants/theme';
import { BADGES } from '@/domain/badges';
import { PILLARS, Pillar } from '@/domain/types';
import { useApp } from '@/state/app-store';

export function ProgressScreen() {
  const { t } = useTranslation();
  const { stats } = useApp();
  const { rank, next, ratio, remaining } = stats.progress;
  const labels = Object.fromEntries(PILLARS.map((p) => [p, t(`pillars.${p}`)])) as Record<Pillar, string>;
  const earned = new Set(stats.badges);

  return (
    <Screen testID="progress-screen">
      <Text variant="title">{t('progress.title')}</Text>

      <View style={styles.rankCard} testID="rank-card-summary">
        <RankCrest level={rank.level} ratio={ratio} size={150} light />
        <Text variant="title" color={Palette.shirt}>
          {t(`ranks.${rank.key}`)}
        </Text>
        <Text variant="small" color={Palette.brassLight}>
          {t('progress.totalPoints')} · {stats.points}
        </Text>
        <View style={styles.progressBlock}>
          <ProgressBar ratio={ratio} track="rgba(233,220,198,0.2)" />
          <Text variant="small" color={Palette.brassLight} style={styles.centerText}>
            {next ? t('progress.toNext', { count: remaining, rank: t(`ranks.${next.key}`) }) : t('progress.maxRank')}
          </Text>
          {next?.minReferrals ? (
            <Text variant="small" color={Palette.brassLight} style={styles.centerText}>
              {t('progress.mentorNeedsReferrals')}
            </Text>
          ) : null}
        </View>
      </View>

      <View style={styles.row}>
        <Section style={styles.half}>
          <Text variant="small" color={Palette.flannel}>
            {t('progress.streak')}
          </Text>
          <Text variant="number" color={Palette.oxblood}>
            {t('common.days', { count: stats.streak.current })}
          </Text>
        </Section>
        <Section style={styles.half}>
          <Text variant="small" color={Palette.flannel}>
            {t('progress.joker')}
          </Text>
          <Text variant="subtitle">{stats.streak.jokerAvailable ? t('progress.jokerAvailable') : t('progress.jokerUsed')}</Text>
          <Text variant="small" color={Palette.flannel}>
            {t('progress.jokerHint')}
          </Text>
        </Section>
      </View>

      <Section title={t('progress.radarTitle')}>
        <PillarRadar levels={stats.pillars} labels={labels} />
      </Section>

      <Section title={t('progress.badgesTitle')}>
        <Text variant="small" color={Palette.flannel}>
          {t('progress.badgesCount', { earned: earned.size, total: BADGES.length })}
        </Text>
        <View style={styles.badges}>
          {BADGES.map((b) => {
            const on = earned.has(b.id);
            return (
              <View key={b.id} style={[styles.badge, on ? styles.badgeOn : styles.badgeOff]} testID={`badge-${b.id}`} accessibilityState={{ disabled: !on }}>
                <View style={[styles.medal, { backgroundColor: on ? Palette.brass : Palette.linen }]} />
                <Text variant="small" color={on ? Palette.ink : Palette.flannel} style={styles.badgeText}>
                  {t(`badges.${b.id}`)}
                </Text>
              </View>
            );
          })}
        </View>
      </Section>

      <Button testID="open-rank-card" kind="secondary" label={t('progress.shareCard')} onPress={() => router.push('/rank-card')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  rankCard: {
    backgroundColor: Palette.ink,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  progressBlock: { alignSelf: 'stretch', gap: Spacing.sm, marginTop: Spacing.sm },
  centerText: { textAlign: 'center' },
  row: { flexDirection: 'row', gap: Spacing.md },
  half: { flex: 1, gap: Spacing.xs },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  badge: {
    width: '31%',
    minWidth: 96,
    flexGrow: 1,
    alignItems: 'center',
    gap: 6,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  badgeOn: { borderColor: Palette.brass, backgroundColor: '#FBF7F0' },
  badgeOff: { borderColor: Palette.linen, borderStyle: 'dashed' },
  medal: { width: 26, height: 26, borderRadius: 13 },
  badgeText: { textAlign: 'center' },
});
