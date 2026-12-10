import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { SEED_CONTENTS } from '@/content/seed';
import { createRepository, DEFAULT_APP_CONFIG, makeReferralCode, Repository } from '@/data';
import type { AccountInfo } from '@/data/repository';
import { earnedBadges } from '@/domain/badges';
import { pickDailyContent } from '@/domain/content';
import { toDay } from '@/domain/dates';
import {
  ActionRequest,
  applyAction,
  computeStreak,
  countOf,
  pillarLevels,
  RejectReason,
  rankProgress,
  totalPoints,
} from '@/domain/gamification';
import type { ActionEvent, AppConfig, DailyContent, Lang, Niche, Pillar, Profile } from '@/domain/types';
import i18n from '@/i18n';
import { scheduleDailyReminder } from '@/lib/notifications';

export type PerformResult = { ok: true; gained: number } | { ok: false; reason: RejectReason | 'generic' };

interface AppState {
  ready: boolean;
  mode: Repository['mode'];
  profile: Profile | null;
  events: ActionEvent[];
  account: AccountInfo;
  config: AppConfig;
  today: string;
  content: DailyContent | null;
  stats: ReturnType<typeof computeStats>;
  completeOnboarding: (input: { displayName: string; niche: Niche; baseline: Record<Pillar, number>; notificationTime: string | null; language: Lang }) => Promise<void>;
  updateProfile: (patch: Partial<Profile>) => Promise<void>;
  setLanguage: (lang: Lang) => Promise<void>;
  perform: (request: ActionRequest) => Promise<PerformResult>;
  applyReferral: (code: string) => Promise<boolean>;
  addEmail: (email: string) => Promise<void>;
  reset: () => Promise<void>;
}

function computeStats(events: ActionEvent[], profile: Profile | null, today: string) {
  const points = totalPoints(events);
  const referrals = countOf(events, 'referral');
  const baseline = profile?.baseline ?? { style: 10, manners: 10, character: 10, family: 10, success: 10, body: 10 };
  return {
    points,
    referrals,
    progress: rankProgress(points, referrals),
    streak: computeStreak(events, today),
    pillars: pillarLevels(events, baseline),
    badges: earnedBadges(events),
    doneToday: {
      read: events.some((e) => e.type === 'read' && e.day === today),
      quiz: events.some((e) => e.type === 'quiz' && e.day === today),
      challenge: events.some((e) => e.type === 'challenge' && e.day === today),
      proof: events.some((e) => e.type === 'proof' && e.day === today),
    },
  };
}

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children, repository, now }: { children: ReactNode; repository?: Repository; now?: () => Date }) {
  const [repo] = useState<Repository>(() => repository ?? createRepository());
  const clock = now ?? (() => new Date());
  const [ready, setReady] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [events, setEvents] = useState<ActionEvent[]>([]);
  const [account, setAccount] = useState<AccountInfo>({ kind: 'local' });
  const [contents, setContents] = useState<DailyContent[]>(SEED_CONTENTS);
  const [config, setConfig] = useState<AppConfig>(DEFAULT_APP_CONFIG);
  const today = toDay(clock());
  // Copie synchrone des événements pour enchaîner des actions sans attendre un rendu.
  const eventsRef = useRef<ActionEvent[]>([]);
  const commitEvents = useCallback((next: ActionEvent[]) => {
    eventsRef.current = next;
    setEvents(next);
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [state, loadedContents, loadedConfig] = await Promise.all([repo.load(), repo.getContents(), repo.getAppConfig()]);
        if (!alive) return;
        setProfile(state.profile);
        commitEvents(state.events);
        setAccount(state.account);
        if (loadedContents.length > 0) setContents(loadedContents);
        setConfig(loadedConfig);
        if (state.profile) await i18n.changeLanguage(state.profile.language);
      } catch (error) {
        console.warn('Chargement impossible, contenu de démonstration affiché', error);
      } finally {
        if (alive) setReady(true);
      }
    })();
    return () => {
      alive = false;
    };
  }, [repo, commitEvents]);

  const saveProfile = useCallback(
    async (next: Profile) => {
      setProfile(next);
      await repo.saveProfile(next);
    },
    [repo],
  );

  const completeOnboarding: AppState['completeOnboarding'] = useCallback(
    async (input) => {
      const next: Profile = { ...input, referralCode: makeReferralCode(), onboarded: true };
      await i18n.changeLanguage(input.language);
      await saveProfile(next);
      await scheduleDailyReminder(input.notificationTime);
    },
    [saveProfile],
  );

  const updateProfile = useCallback(
    async (patch: Partial<Profile>) => {
      if (!profile) return;
      await saveProfile({ ...profile, ...patch });
      if ('notificationTime' in patch) await scheduleDailyReminder(patch.notificationTime ?? null);
    },
    [profile, saveProfile],
  );

  const setLanguage = useCallback(
    async (lang: Lang) => {
      await i18n.changeLanguage(lang);
      if (profile) await saveProfile({ ...profile, language: lang });
    },
    [profile, saveProfile],
  );

  const perform = useCallback(
    async (request: ActionRequest): Promise<PerformResult> => {
      const day = toDay(clock());
      const result = applyAction(eventsRef.current, request, day);
      if (!result.ok) return result;
      const previous = eventsRef.current;
      commitEvents([...previous, ...result.added]);
      try {
        await repo.recordEvents(result.added);
      } catch (error) {
        console.warn('Action non enregistrée', error);
        commitEvents(previous);
        return { ok: false, reason: 'generic' };
      }
      return { ok: true, gained: totalPoints(result.added) };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [repo, commitEvents],
  );

  const applyReferral = useCallback(
    async (code: string) => {
      if (!profile) return false;
      const normalized = code.trim().toUpperCase();
      const ok = await repo.applyReferral(normalized, profile);
      if (ok) setProfile({ ...profile, referredBy: normalized });
      return ok;
    },
    [profile, repo],
  );

  const reset = useCallback(async () => {
    await repo.reset();
    setProfile(null);
    commitEvents([]);
  }, [repo, commitEvents]);

  const value = useMemo<AppState>(
    () => ({
      ready,
      mode: repo.mode,
      profile,
      events,
      account,
      config,
      today,
      content: pickDailyContent(contents, today),
      stats: computeStats(events, profile, today),
      completeOnboarding,
      updateProfile,
      setLanguage,
      perform,
      applyReferral,
      addEmail: (email: string) => repo.addEmail(email),
      reset,
    }),
    [ready, repo, profile, events, account, config, today, contents, completeOnboarding, updateProfile, setLanguage, perform, applyReferral, reset],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
