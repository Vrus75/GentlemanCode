export type Lang = 'fr' | 'en';
export type Localized<T = string> = Record<Lang, T>;

export const PILLARS = ['style', 'manners', 'character', 'family', 'success', 'body'] as const;
export type Pillar = (typeof PILLARS)[number];

export const NICHES = ['seduction', 'in_laws', 'young_dad', 'general'] as const;
export type Niche = (typeof NICHES)[number];

export type ActionType = 'read' | 'quiz' | 'challenge' | 'proof' | 'streak_bonus' | 'share' | 'referral';

export interface ActionEvent {
  id: string;
  type: ActionType;
  /** Jour local au format YYYY-MM-DD */
  day: string;
  contentId?: string;
  pillar?: Pillar;
  points: number;
}

export interface QuizQuestion {
  question: Localized;
  options: Localized<string[]>;
  answerIndex: number;
}

export interface DailyContent {
  id: string;
  pillar: Pillar;
  format: 'article' | 'video' | 'photo';
  /** URL d'une vidéo en voix off ou d'une photo (optionnelle dans le MVP) */
  mediaUrl?: string;
  /** Date de publication programmée (YYYY-MM-DD), sinon rotation */
  publishOn?: string;
  niches?: Niche[];
  title: Localized;
  rule: Localized;
  body: Localized;
  challenge: Localized;
  quiz: QuizQuestion[];
}

export interface Profile {
  displayName: string;
  niche: Niche;
  language: Lang;
  /** Heure de la notification quotidienne, "HH:MM", ou null si désactivée */
  notificationTime: string | null;
  baseline: Record<Pillar, number>;
  referralCode: string;
  referredBy?: string;
  onboarded: boolean;
}

export interface AppConfig {
  subscriptionPrice: number;
  subscriptionCurrency: string;
}
