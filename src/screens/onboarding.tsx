import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Button } from '@/components/button';
import { Choice } from '@/components/choice';
import { ProgressBar } from '@/components/progress-bar';
import { RankCrest } from '@/components/rank-crest';
import { Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { BRAND } from '@/constants/brand';
import { Fonts, Palette, Radius, Spacing } from '@/constants/theme';
import { baselineFromAnswers, ONBOARDING_QUESTIONS } from '@/domain/gamification';
import { Lang, NICHES, Niche } from '@/domain/types';
import { REMINDER_TIMES } from '@/lib/notifications';
import { useApp } from '@/state/app-store';

const TOTAL_STEPS = 2 + ONBOARDING_QUESTIONS.length + 1;

export function OnboardingScreen() {
  const { t, i18n } = useTranslation();
  const { completeOnboarding } = useApp();
  const lang = (i18n.language === 'en' ? 'en' : 'fr') as Lang;
  const [step, setStep] = useState(0);
  const [niche, setNiche] = useState<Niche | null>(null);
  const [answers, setAnswers] = useState<(number | null)[]>(ONBOARDING_QUESTIONS.map(() => null));
  const [name, setName] = useState('');
  const [time, setTime] = useState<string | null>(REMINDER_TIMES[0]);
  const [saving, setSaving] = useState(false);

  const next = () => setStep((s) => s + 1);
  const back = () => setStep((s) => Math.max(0, s - 1));

  const finish = async () => {
    if (!niche) return;
    setSaving(true);
    await completeOnboarding({
      displayName: name.trim(),
      niche,
      baseline: baselineFromAnswers(answers.map((a) => a ?? 0)),
      notificationTime: time,
      language: lang,
    });
    router.replace('/');
  };

  if (step === 0) {
    return (
      <Screen background={Palette.ink} testID="onboarding-welcome">
        <View style={styles.hero}>
          <RankCrest level={1} ratio={0.12} size={150} light />
          <Text variant="hero" color={Palette.shirt} style={styles.center}>
            {BRAND.name}
          </Text>
          <Text variant="subtitle" color={Palette.brassLight} style={[styles.center, styles.tagline]}>
            {BRAND.tagline[lang]}
          </Text>
        </View>
        <View style={styles.langRow} accessibilityRole="radiogroup">
          {(['fr', 'en'] as Lang[]).map((l) => (
            <Pressable
              key={l}
              testID={`lang-${l}`}
              accessibilityRole="radio"
              accessibilityState={{ selected: lang === l }}
              onPress={() => i18n.changeLanguage(l)}
              style={[styles.langPill, lang === l && styles.langPillActive]}>
              <Text variant="smallStrong" color={lang === l ? Palette.ink : Palette.brassLight}>
                {l === 'fr' ? 'Français' : 'English'}
              </Text>
            </Pressable>
          ))}
        </View>
        <Button testID="start" label={t('onboarding.start')} onPress={next} />
      </Screen>
    );
  }

  const header = (
    <View style={styles.header}>
      <Pressable onPress={back} accessibilityRole="button" hitSlop={12}>
        <Text variant="smallStrong" color={Palette.flannel}>
          {t('common.back')}
        </Text>
      </Pressable>
      <ProgressBar ratio={step / (TOTAL_STEPS - 1)} color={Palette.oxblood} />
    </View>
  );

  if (step === 1) {
    return (
      <Screen testID="onboarding-niche">
        {header}
        <Text variant="title">{t('onboarding.nicheTitle')}</Text>
        <Text color={Palette.flannel}>{t('onboarding.nicheHint')}</Text>
        <View style={styles.list}>
          {NICHES.map((n) => (
            <Choice
              key={n}
              testID={`niche-${n}`}
              label={t(`onboarding.niches.${n}.title`)}
              description={t(`onboarding.niches.${n}.subtitle`)}
              selected={niche === n}
              onPress={() => setNiche(n)}
            />
          ))}
        </View>
        <Button testID="continue" label={t('common.continue')} disabled={!niche} onPress={next} />
      </Screen>
    );
  }

  const questionIndex = step - 2;
  if (questionIndex < ONBOARDING_QUESTIONS.length) {
    const q = ONBOARDING_QUESTIONS[questionIndex];
    const options = t(`onboarding.questions.${q.key}.answers`, { returnObjects: true }) as string[];
    return (
      <Screen testID={`onboarding-q${questionIndex}`}>
        {header}
        <Text variant="small" color={Palette.flannel}>
          {t('onboarding.questionCounter', { current: questionIndex + 1, total: ONBOARDING_QUESTIONS.length })}
        </Text>
        <Text variant="title">{t(`onboarding.questions.${q.key}.title`)}</Text>
        <View style={styles.list}>
          {options.map((label, i) => (
            <Choice
              key={label}
              testID={`answer-${i}`}
              label={label}
              selected={answers[questionIndex] === i}
              onPress={() => {
                setAnswers((prev) => prev.map((a, j) => (j === questionIndex ? i : a)));
                setTimeout(next, 180);
              }}
            />
          ))}
        </View>
      </Screen>
    );
  }

  return (
    <Screen testID="onboarding-final">
      {header}
      <Text variant="title">{t('onboarding.finalTitle')}</Text>
      <View style={styles.field}>
        <Text variant="bodyStrong">{t('onboarding.nameLabel')}</Text>
        <TextInput
          testID="name-input"
          value={name}
          onChangeText={setName}
          placeholder={t('onboarding.namePlaceholder')}
          placeholderTextColor={Palette.flannel}
          autoCapitalize="words"
          style={styles.input}
        />
      </View>
      <View style={styles.field}>
        <Text variant="bodyStrong">{t('onboarding.notifLabel')}</Text>
        <View style={styles.timeRow}>
          {[...REMINDER_TIMES, null].map((value) => (
            <Pressable
              key={value ?? 'none'}
              accessibilityRole="radio"
              accessibilityState={{ selected: time === value }}
              onPress={() => setTime(value)}
              style={[styles.timePill, time === value && styles.timePillActive]}>
              <Text variant="smallStrong" color={time === value ? Palette.paper : Palette.ink}>
                {value ?? t('onboarding.notifNone')}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
      <Button testID="enter" label={t('onboarding.enter')} loading={saving} onPress={finish} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: Spacing.md, paddingTop: Spacing.xxl, paddingBottom: Spacing.lg },
  center: { textAlign: 'center' },
  tagline: { fontFamily: Fonts.displayItalic, maxWidth: 420 },
  langRow: { flexDirection: 'row', justifyContent: 'center', gap: Spacing.sm },
  langPill: { borderWidth: 1, borderColor: Palette.brass, borderRadius: Radius.pill, paddingVertical: 8, paddingHorizontal: Spacing.md },
  langPillActive: { backgroundColor: Palette.brassLight, borderColor: Palette.brassLight },
  header: { gap: Spacing.md },
  list: { gap: Spacing.sm },
  field: { gap: Spacing.sm },
  input: {
    fontFamily: Fonts.body,
    fontSize: 16,
    color: Palette.ink,
    backgroundColor: Palette.paper,
    borderWidth: 1,
    borderColor: Palette.linen,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 14,
  },
  timeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  timePill: { borderWidth: 1, borderColor: Palette.ink, borderRadius: Radius.pill, paddingVertical: 8, paddingHorizontal: Spacing.md },
  timePillActive: { backgroundColor: Palette.ink },
});
