import type { SupabaseClient } from '@supabase/supabase-js';

import type { ActionEvent, AppConfig, DailyContent, Pillar, Profile } from '@/domain/types';

import { DEFAULT_APP_CONFIG, LoadedState, Repository } from './repository';

interface ProfileRow {
  id: string;
  display_name: string;
  niche: Profile['niche'];
  language: Profile['language'];
  notification_time: string | null;
  baseline: Record<Pillar, number>;
  referral_code: string;
  referred_by: string | null;
  onboarded: boolean;
}

interface ActionRow {
  id: string;
  type: ActionEvent['type'];
  day: string;
  content_id: string | null;
  pillar: Pillar | null;
  points: number;
}

interface ContentRow {
  id: string;
  pillar: Pillar;
  format: DailyContent['format'];
  media_url: string | null;
  publish_on: string | null;
  niches: DailyContent['niches'] | null;
  title: DailyContent['title'];
  rule: DailyContent['rule'];
  body: DailyContent['body'];
  challenge: DailyContent['challenge'];
  quiz: DailyContent['quiz'];
}

export const toProfile = (r: ProfileRow): Profile => ({
  displayName: r.display_name,
  niche: r.niche,
  language: r.language,
  notificationTime: r.notification_time ? r.notification_time.slice(0, 5) : null,
  baseline: r.baseline,
  referralCode: r.referral_code,
  referredBy: r.referred_by ?? undefined,
  onboarded: r.onboarded,
});

export const toEvent = (r: ActionRow): ActionEvent => ({
  id: r.id,
  type: r.type,
  day: r.day,
  contentId: r.content_id ?? undefined,
  pillar: r.pillar ?? undefined,
  points: r.points,
});

export const toContent = (r: ContentRow): DailyContent => ({
  id: r.id,
  pillar: r.pillar,
  format: r.format,
  mediaUrl: r.media_url ?? undefined,
  publishOn: r.publish_on ?? undefined,
  niches: r.niches ?? undefined,
  title: r.title,
  rule: r.rule,
  body: r.body,
  challenge: r.challenge,
  quiz: r.quiz,
});

export class SupabaseRepository implements Repository {
  readonly mode = 'supabase' as const;

  constructor(private client: SupabaseClient) {}

  /** Session existante, sinon connexion anonyme : l'utilisateur commence sans formulaire. */
  private async userId(): Promise<string> {
    const { data } = await this.client.auth.getSession();
    if (data.session) return data.session.user.id;
    const { data: signIn, error } = await this.client.auth.signInAnonymously();
    if (error || !signIn.user) throw error ?? new Error('Anonymous sign-in failed');
    return signIn.user.id;
  }

  async load(): Promise<LoadedState> {
    const id = await this.userId();
    const [{ data: user }, profileRes, actionsRes] = await Promise.all([
      this.client.auth.getUser(),
      this.client.from('profiles').select('*').eq('id', id).maybeSingle<ProfileRow>(),
      this.client.from('user_actions').select('id,type,day,content_id,pillar,points').eq('user_id', id).order('created_at'),
    ]);
    if (profileRes.error) throw profileRes.error;
    if (actionsRes.error) throw actionsRes.error;
    const email = user.user?.email;
    return {
      profile: profileRes.data ? toProfile(profileRes.data) : null,
      events: (actionsRes.data as ActionRow[]).map(toEvent),
      account: email ? { kind: 'email', userId: id, email } : { kind: 'anonymous', userId: id },
    };
  }

  async saveProfile(p: Profile) {
    const id = await this.userId();
    const { error } = await this.client.from('profiles').upsert({
      id,
      display_name: p.displayName,
      niche: p.niche,
      language: p.language,
      notification_time: p.notificationTime,
      baseline: p.baseline,
      referral_code: p.referralCode,
      onboarded: p.onboarded,
    });
    if (error) throw error;
  }

  async recordEvents(events: ActionEvent[]) {
    const id = await this.userId();
    // Une à une et dans l'ordre : le bonus de série est vérifié après l'action du jour.
    // Les points sont recalculés par le serveur (trigger) : aucune valeur n'est envoyée.
    for (const e of events) {
      const { error } = await this.client
        .from('user_actions')
        .insert({ user_id: id, type: e.type, day: e.day, content_id: e.contentId ?? null, pillar: e.pillar ?? null });
      if (error) throw error;
    }
  }

  async getContents(): Promise<DailyContent[]> {
    const { data, error } = await this.client.from('contents').select('*').eq('published', true);
    if (error) throw error;
    return (data as ContentRow[]).map(toContent);
  }

  async getAppConfig(): Promise<AppConfig> {
    const { data, error } = await this.client
      .from('app_config')
      .select('subscription_price,subscription_currency')
      .eq('id', 1)
      .maybeSingle<{ subscription_price: number; subscription_currency: string }>();
    if (error || !data) return DEFAULT_APP_CONFIG;
    return { subscriptionPrice: Number(data.subscription_price), subscriptionCurrency: data.subscription_currency };
  }

  async applyReferral(code: string) {
    const id = await this.userId();
    // La clé étrangère referred_by -> profiles.referral_code valide le code côté serveur.
    const { error } = await this.client.from('profiles').update({ referred_by: code }).eq('id', id);
    if (error) {
      if (error.code === '23503' || error.code === '23514') return false;
      throw error;
    }
    return true;
  }

  async addEmail(email: string) {
    const { error } = await this.client.auth.updateUser({ email });
    if (error) throw error;
  }

  async reset() {
    await this.client.auth.signOut();
  }
}
