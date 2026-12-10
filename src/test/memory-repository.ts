import { SEED_CONTENTS } from '@/content/seed';
import { DEFAULT_APP_CONFIG, Repository } from '@/data/repository';
import type { ActionEvent, AppConfig, Profile } from '@/domain/types';

/** Dépôt en mémoire pour les tests d'écrans. */
export class MemoryRepository implements Repository {
  readonly mode = 'local' as const;
  saved: ActionEvent[] = [];
  constructor(
    public profile: Profile | null = null,
    public events: ActionEvent[] = [],
    public config: AppConfig = DEFAULT_APP_CONFIG,
  ) {}
  async load() {
    return { profile: this.profile, events: [...this.events], account: { kind: 'local' as const } };
  }
  async saveProfile(p: Profile) {
    this.profile = p;
  }
  async recordEvents(e: ActionEvent[]) {
    this.saved.push(...e);
  }
  async getContents() {
    return SEED_CONTENTS;
  }
  async getAppConfig() {
    return this.config;
  }
  async applyReferral(code: string) {
    return code === 'GOOD22';
  }
  async addEmail() {}
  async reset() {
    this.profile = null;
  }
}

export const testProfile = (patch: Partial<Profile> = {}): Profile => ({
  displayName: 'Thomas',
  niche: 'young_dad',
  language: 'fr',
  notificationTime: null,
  baseline: { style: 10, manners: 25, character: 40, family: 55, success: 40, body: 40 },
  referralCode: 'ABCD23',
  onboarded: true,
  ...patch,
});
