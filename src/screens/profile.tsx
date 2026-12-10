import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Button } from '@/components/button';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { Text } from '@/components/text';
import { Fonts, Palette, Radius, Spacing } from '@/constants/theme';
import { Lang } from '@/domain/types';
import { REMINDER_TIMES } from '@/lib/notifications';
import { useApp } from '@/state/app-store';

function Pills<T extends string | null>({ options, value, onChange, label }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void; label: (v: T) => string }) {
  return (
    <View style={styles.pills} accessibilityRole="radiogroup">
      {options.map((o) => (
        <Pressable
          key={o.value ?? 'none'}
          testID={`pill-${label(o.value)}`}
          accessibilityRole="radio"
          accessibilityState={{ selected: value === o.value }}
          onPress={() => onChange(o.value)}
          style={[styles.pill, value === o.value && styles.pillActive]}>
          <Text variant="smallStrong" color={value === o.value ? Palette.paper : Palette.ink}>
            {o.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

export function ProfileScreen() {
  const { t, i18n } = useTranslation();
  const { profile, config, account, mode, updateProfile, setLanguage, applyReferral, addEmail, reset } = useApp();
  const [name, setName] = useState(profile?.displayName ?? '');
  const [code, setCode] = useState('');
  const [referralError, setReferralError] = useState(false);
  const [email, setEmail] = useState('');
  const [emailSent, setEmailSent] = useState(false);
  const lang = (i18n.language === 'en' ? 'en' : 'fr') as Lang;
  if (!profile) return null;

  const price = new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-GB', { style: 'currency', currency: config.subscriptionCurrency }).format(config.subscriptionPrice);

  return (
    <Screen testID="profile-screen">
      <Text variant="title">{t('profile.title')}</Text>

      <Section>
        <Text variant="bodyStrong">{t('profile.name')}</Text>
        <TextInput
          testID="profile-name"
          value={name}
          onChangeText={setName}
          onBlur={() => name.trim() !== profile.displayName && updateProfile({ displayName: name.trim() })}
          style={styles.input}
        />
        <Text variant="bodyStrong">{t('profile.language')}</Text>
        <Pills<Lang>
          options={[
            { value: 'fr', label: 'Français' },
            { value: 'en', label: 'English' },
          ]}
          value={lang}
          onChange={setLanguage}
          label={(v) => `lang-${v}`}
        />
        <Text variant="bodyStrong">{t('profile.notifications')}</Text>
        <Pills<string | null>
          options={[...REMINDER_TIMES.map((v) => ({ value: v as string | null, label: v })), { value: null, label: t('profile.notifOff') }]}
          value={profile.notificationTime}
          onChange={(v) => updateProfile({ notificationTime: v })}
          label={(v) => `time-${v ?? 'off'}`}
        />
        {Platform.OS === 'web' ? (
          <Text variant="small" color={Palette.flannel}>
            {t('profile.notifWebHint')}
          </Text>
        ) : null}
      </Section>

      <Section title={t('profile.subscription')} accent={Palette.brass}>
        <Text variant="subtitle" testID="profile-price">
          {t('paywall.perMonth', { price })}
        </Text>
        <Button testID="open-paywall" label={t('profile.subscriptionCta')} onPress={() => router.push('/paywall')} />
      </Section>

      <Section title={t('profile.referralTitle')}>
        <Text variant="small" color={Palette.flannel}>
          {t('profile.referralYourCode')}
        </Text>
        <Text variant="number" color={Palette.oxblood} selectable testID="referral-code" style={styles.code}>
          {profile.referralCode}
        </Text>
        <Text variant="small" color={Palette.flannel}>
          {t('profile.referralHint')}
        </Text>
        {profile.referredBy ? (
          <Text variant="bodyStrong" testID="referred-by">
            {t('profile.referralApplied', { code: profile.referredBy })}
          </Text>
        ) : (
          <View style={styles.inline}>
            <TextInput
              testID="referral-input"
              value={code}
              onChangeText={(v) => {
                setCode(v.toUpperCase());
                setReferralError(false);
              }}
              placeholder={t('profile.referralEnter')}
              placeholderTextColor={Palette.flannel}
              autoCapitalize="characters"
              maxLength={6}
              style={[styles.input, styles.flex]}
            />
            <Button
              testID="referral-apply"
              kind="secondary"
              label={t('profile.referralApply')}
              disabled={code.length !== 6}
              onPress={async () => setReferralError(!(await applyReferral(code)))}
            />
          </View>
        )}
        {referralError ? (
          <Text variant="small" color={Palette.error}>
            {t('profile.referralInvalid')}
          </Text>
        ) : null}
      </Section>

      <Section title={t('profile.account')}>
        {account.kind === 'local' ? <Text color={Palette.flannel}>{t('profile.accountLocal')}</Text> : null}
        {account.kind === 'email' ? <Text>{t('profile.accountEmail', { email: account.email })}</Text> : null}
        {account.kind === 'anonymous' ? (
          <>
            <Text color={Palette.flannel}>{t('profile.accountAnon')}</Text>
            {emailSent ? (
              <Text variant="bodyStrong" color={Palette.success}>
                {t('profile.emailSent')}
              </Text>
            ) : (
              <View style={styles.inline}>
                <TextInput value={email} onChangeText={setEmail} placeholder={t('profile.emailPlaceholder')} placeholderTextColor={Palette.flannel} keyboardType="email-address" autoCapitalize="none" style={[styles.input, styles.flex]} />
                <Button kind="secondary" label={t('profile.emailSave')} disabled={!email.includes('@')} onPress={async () => { await addEmail(email.trim()); setEmailSent(true); }} />
              </View>
            )}
          </>
        ) : null}
        {mode === 'local' ? (
          <Button
            testID="reset"
            kind="ghost"
            label={t('profile.reset')}
            onPress={async () => {
              await reset();
              router.replace('/onboarding');
            }}
          />
        ) : null}
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  input: {
    fontFamily: Fonts.body,
    fontSize: 16,
    color: Palette.ink,
    borderWidth: 1,
    borderColor: Palette.linen,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
  },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  pill: { borderWidth: 1, borderColor: Palette.ink, borderRadius: Radius.pill, paddingVertical: 7, paddingHorizontal: Spacing.md },
  pillActive: { backgroundColor: Palette.ink },
  inline: { flexDirection: 'row', gap: Spacing.sm, alignItems: 'center' },
  code: { letterSpacing: 4 },
});
