import AsyncStorage from '@react-native-async-storage/async-storage';

import { SEED_CONTENTS } from '@/content/seed';
import type { ActionEvent, Profile } from '@/domain/types';

import { DEFAULT_APP_CONFIG, LoadedState, REFERRAL_CODE_PATTERN, Repository } from './repository';

const KEY = 'gentleman:v1:state';

interface Stored {
  profile: Profile | null;
  events: ActionEvent[];
}

export class LocalRepository implements Repository {
  readonly mode = 'local' as const;

  private async read(): Promise<Stored> {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return { profile: null, events: [] };
    try {
      const parsed = JSON.parse(raw) as Stored;
      return { profile: parsed.profile ?? null, events: parsed.events ?? [] };
    } catch {
      return { profile: null, events: [] };
    }
  }

  private async write(state: Stored) {
    await AsyncStorage.setItem(KEY, JSON.stringify(state));
  }

  async load(): Promise<LoadedState> {
    const state = await this.read();
    return { ...state, account: { kind: 'local' } };
  }

  async saveProfile(profile: Profile) {
    const state = await this.read();
    await this.write({ ...state, profile });
  }

  async recordEvents(events: ActionEvent[]) {
    const state = await this.read();
    await this.write({ ...state, events: [...state.events, ...events] });
  }

  async getContents() {
    return SEED_CONTENTS;
  }

  async getAppConfig() {
    return DEFAULT_APP_CONFIG;
  }

  async applyReferral(code: string, profile: Profile) {
    // Hors ligne, on ne peut vérifier que le format du code.
    if (!REFERRAL_CODE_PATTERN.test(code) || code === profile.referralCode) return false;
    await this.saveProfile({ ...profile, referredBy: code });
    return true;
  }

  async addEmail() {
    throw new Error('Email accounts require Supabase');
  }

  async reset() {
    await AsyncStorage.removeItem(KEY);
  }
}
