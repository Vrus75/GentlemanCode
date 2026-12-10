import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, TextInput, View } from 'react-native';

import { Button } from '@/components/button';
import { Choice } from '@/components/choice';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { Text } from '@/components/text';
import { Toast } from '@/components/toast';
import { Fonts, Palette, Radius, Spacing } from '@/constants/theme';
import { loc } from '@/domain/content';
import { isSunday, parseDay } from '@/domain/dates';
import { POINTS, weeklyReview } from '@/domain/gamification';
import { DailyContent, Lang } from '@/domain/types';
import { PerformResult, useApp } from '@/state/app-store';

function useToast() {
  const { t } = useTranslation();
  const [toast, setToast] = useState<{ message: string; tone: 'success' | 'error' } | null>(null);
  const show = useCallback(
    (result: PerformResult) => {
      if (result.ok) setToast({ message: t('common.pointsGained', { count: result.gained }), tone: 'success' });
      else setToast({ message: t(`errors.${result.reason}`), tone: 'error' });
    },
    [t],
  );
  const hide = useCallback(() => setToast(null), []);
  return { toast, show, hide };
}

export function TodayScreen() {
  const { t, i18n } = useTranslation();
  const lang = (i18n.language === 'en' ? 'en' : 'fr') as Lang;
  const { profile, content, stats, today, perform } = useApp();
  const { toast, show, hide } = useToast();
  const done = stats.doneToday;
  const dateLabel = parseDay(today).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <View style={styles.flex}>
      <Screen testID="today-screen">
        <View style={styles.header}>
          <View style={styles.flex}>
            <Text variant="small" color={Palette.flannel}>
              {dateLabel.charAt(0).toUpperCase() + dateLabel.slice(1)}
            </Text>
            <Text variant="title">{profile?.displayName ? t('today.greeting', { name: profile.displayName }) : t('today.greetingAnon')}</Text>
          </View>
          <View style={styles.stat} testID="today-streak">
            <Text variant="number" color={Palette.oxblood}>
              {stats.streak.current}
            </Text>
            <Text variant="small" color={Palette.flannel}>
              {t('today.streak')}
            </Text>
          </View>
          <View style={styles.stat} testID="today-points">
            <Text variant="number" color={Palette.brass}>
              {stats.points}
            </Text>
            <Text variant="small" color={Palette.flannel}>
              pts
            </Text>
          </View>
        </View>

        {isSunday(today) && profile ? <SundayReview /> : null}

        {content ? (
          <>
            <ContentCard content={content} lang={lang} read={done.read} onRead={async () => show(await perform({ type: 'read', contentId: content.id, pillar: content.pillar }))} />
            <Quiz key={content.id} content={content} lang={lang} passed={done.quiz} onPass={async () => show(await perform({ type: 'quiz', contentId: content.id, pillar: content.pillar }))} />
            <Challenge
              content={content}
              lang={lang}
              done={done.challenge}
              proofDone={done.proof}
              onDone={async () => show(await perform({ type: 'challenge', contentId: content.id, pillar: content.pillar }))}
              onProof={async () => show(await perform({ type: 'proof', contentId: content.id, pillar: content.pillar }))}
            />
            {done.read && done.quiz && done.challenge && done.proof ? (
              <Text variant="subtitle" color={Palette.flannel} style={styles.allDone} testID="all-done">
                {t('today.allDone')}
              </Text>
            ) : null}
          </>
        ) : null}
      </Screen>
      <Toast message={toast?.message ?? null} tone={toast?.tone} onHide={hide} />
    </View>
  );
}

function SundayReview() {
  const { t } = useTranslation();
  const { events, today, profile } = useApp();
  if (!profile) return null;
  const review = weeklyReview(events, today, profile.baseline);
  return (
    <Section title={t('today.sundayTitle')} accent={Palette.brass} testID="sunday-review">
      <Text>{t('today.sundayBody', { points: review.points, challenges: review.challenges, days: review.activeDays })}</Text>
      <Text variant="bodyStrong">{t('today.sundayWeakest', { pillar: t(`pillars.${review.weakest}`) })}</Text>
    </Section>
  );
}

function ContentCard({ content, lang, read, onRead }: { content: DailyContent; lang: Lang; read: boolean; onRead: () => void }) {
  const { t } = useTranslation();
  return (
    <View style={styles.contentCard} testID="content-card">
      <View style={styles.pillarRow}>
        <View style={styles.pillarTag}>
          <Text variant="smallStrong" color={Palette.oxblood}>
            {t(`pillars.${content.pillar}`)}
          </Text>
        </View>
        {content.format === 'video' ? (
          <Text variant="small" color={Palette.flannel}>
            {t('today.videoSoon')}
          </Text>
        ) : null}
      </View>
      <Text variant="hero">{loc(content.title, lang)}</Text>
      <View style={styles.rule}>
        <Text variant="small" color={Palette.brass} style={styles.ruleLabel}>
          {t('today.ruleOfDay')}
        </Text>
        <Text variant="subtitle" style={styles.ruleText}>
          {loc(content.rule, lang)}
        </Text>
      </View>
      <Text style={styles.bodyText}>{loc(content.body, lang)}</Text>
      <Button testID="mark-read" kind={read ? 'secondary' : 'primary'} label={read ? t('today.readDone') : t('today.markRead')} points={read ? undefined : POINTS.read} disabled={read} onPress={onRead} />
    </View>
  );
}

function Quiz({ content, lang, passed, onPass }: { content: DailyContent; lang: Lang; passed: boolean; onPass: () => void }) {
  const { t } = useTranslation();
  const [picked, setPicked] = useState<(number | null)[]>(content.quiz.map(() => null));
  const [checked, setChecked] = useState(false);
  const correct = content.quiz.filter((q, i) => picked[i] === q.answerIndex).length;
  const complete = picked.every((p) => p !== null);

  const submit = () => {
    setChecked(true);
    if (correct === content.quiz.length) onPass();
  };

  return (
    <Section title={t('today.quizTitle')} accent={passed ? Palette.success : undefined} testID="quiz">
      {content.quiz.map((q, qi) => (
        <View key={qi} style={styles.question}>
          <Text variant="bodyStrong">{`${qi + 1}. ${loc(q.question, lang)}`}</Text>
          {loc(q.options, lang).map((option, oi) => {
            const revealPick = !passed && checked && picked[qi] === oi;
            const state = passed ? (oi === q.answerIndex ? 'correct' : undefined) : revealPick ? (oi === q.answerIndex ? 'correct' : 'wrong') : undefined;
            return (
              <Choice
                key={oi}
                testID={`quiz-${qi}-${oi}`}
                label={option}
                selected={passed ? oi === q.answerIndex : picked[qi] === oi}
                state={state}
                onPress={() => {
                  if (passed) return;
                  setChecked(false);
                  setPicked((prev) => prev.map((p, j) => (j === qi ? oi : p)));
                }}
              />
            );
          })}
        </View>
      ))}
      {passed ? (
        <Text variant="bodyStrong" color={Palette.success}>
          {t('today.quizPassed')}
        </Text>
      ) : (
        <>
          {checked && correct < content.quiz.length ? (
            <Text color={Palette.error} testID="quiz-failed">
              {t('today.quizFailed', { correct, total: content.quiz.length })}
            </Text>
          ) : null}
          <Button testID="quiz-submit" label={t('today.quizSubmit')} points={POINTS.quiz} disabled={!complete} onPress={submit} />
        </>
      )}
    </Section>
  );
}

function Challenge({
  content,
  lang,
  done,
  proofDone,
  onDone,
  onProof,
}: {
  content: DailyContent;
  lang: Lang;
  done: boolean;
  proofDone: boolean;
  onDone: () => void;
  onProof: () => void;
}) {
  const { t } = useTranslation();
  const [proof, setProof] = useState('');
  return (
    <Section title={t('today.challengeTitle')} accent={done ? Palette.success : Palette.oxblood} testID="challenge">
      <Text variant="subtitle">{loc(content.challenge, lang)}</Text>
      <Button
        testID="challenge-done"
        kind={done ? 'secondary' : 'primary'}
        label={done ? t('today.challengeCompleted') : t('today.challengeDone')}
        points={done ? undefined : POINTS.challenge}
        disabled={done}
        onPress={onDone}
      />
      {done ? (
        <View style={styles.proof}>
          <Text variant="bodyStrong">{t('today.proofTitle')}</Text>
          {proofDone ? (
            <Text color={Palette.success} variant="bodyStrong">
              {t('today.proofDone')}
            </Text>
          ) : (
            <>
              <Text variant="small" color={Palette.flannel}>
                {t('today.proofHint')}
              </Text>
              <TextInput
                testID="proof-input"
                value={proof}
                onChangeText={setProof}
                placeholder={t('today.proofPlaceholder')}
                placeholderTextColor={Palette.flannel}
                multiline
                style={styles.input}
              />
              <Button testID="proof-submit" kind="secondary" label={t('today.proofSubmit')} points={POINTS.proof} disabled={proof.trim().length < 8} onPress={onProof} />
            </>
          )}
        </View>
      ) : null}
    </Section>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'flex-end', gap: Spacing.md },
  stat: { alignItems: 'center', minWidth: 52 },
  contentCard: {
    backgroundColor: Palette.paper,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Palette.linen,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  pillarRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pillarTag: { backgroundColor: Palette.oxbloodSoft, borderRadius: Radius.pill, paddingHorizontal: 10, paddingVertical: 3 },
  rule: { borderLeftWidth: 3, borderLeftColor: Palette.brass, paddingLeft: Spacing.md, gap: 2 },
  ruleLabel: { fontFamily: Fonts.bodyBold },
  ruleText: { fontFamily: Fonts.displayItalic },
  bodyText: { maxWidth: 620 },
  question: { gap: Spacing.sm },
  proof: { gap: Spacing.sm, borderTopWidth: 1, borderTopColor: Palette.linen, paddingTop: Spacing.md },
  input: {
    minHeight: 80,
    fontFamily: Fonts.body,
    fontSize: 16,
    color: Palette.ink,
    borderWidth: 1,
    borderColor: Palette.linen,
    borderRadius: Radius.md,
    padding: Spacing.md,
    textAlignVertical: 'top',
  },
  allDone: { textAlign: 'center', fontFamily: Fonts.displayItalic },
});
