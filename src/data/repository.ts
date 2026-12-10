import type { ActionEvent, AppConfig, DailyContent, Profile } from '@/domain/types';

export type AccountInfo =
  | { kind: 'local' }
  | { kind: 'anonymous'; userId: string }
  | { kind: 'email'; userId: string; email: string };

export interface LoadedState {
  profile: Profile | null;
  events: ActionEvent[];
  account: AccountInfo;
}

/**
 * Accès aux données. Deux implémentations :
 * - LocalRepository : mode démo, tout reste sur l'appareil (aucun compte requis) ;
 * - SupabaseRepository : comptes, contenus programmés et barème vérifié côté serveur.
 */
export interface Repository {
  readonly mode: 'local' | 'supabase';
  load(): Promise<LoadedState>;
  saveProfile(profile: Profile): Promise<void>;
  recordEvents(events: ActionEvent[]): Promise<void>;
  getContents(): Promise<DailyContent[]>;
  getAppConfig(): Promise<AppConfig>;
  /** Enregistre le code de parrainage ; renvoie false si le code n'existe pas. */
  applyReferral(code: string, profile: Profile): Promise<boolean>;
  addEmail(email: string): Promise<void>;
  reset(): Promise<void>;
}

export const DEFAULT_APP_CONFIG: AppConfig = { subscriptionPrice: 2.99, subscriptionCurrency: 'EUR' };

export function makeReferralCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) code += alphabet[Math.floor(Math.random() * alphabet.length)];
  return code;
}

export const REFERRAL_CODE_PATTERN = /^[A-HJ-NP-Z2-9]{6}$/;
