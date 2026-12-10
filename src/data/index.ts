import { supabase } from '@/lib/supabase';

import { LocalRepository } from './local-repository';
import type { Repository } from './repository';
import { SupabaseRepository } from './supabase-repository';

export function createRepository(): Repository {
  return supabase ? new SupabaseRepository(supabase) : new LocalRepository();
}

export * from './repository';
