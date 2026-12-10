import { daysBetween } from './dates';
import { DailyContent, Lang, Localized } from './types';

const EPOCH = '2026-01-05'; // un lundi : la rotation démarre sur le premier contenu

/**
 * Contenu du jour : celui programmé pour aujourd'hui s'il existe,
 * sinon une rotation stable sur la bibliothèque.
 */
export function pickDailyContent(contents: DailyContent[], today: string): DailyContent | null {
  if (contents.length === 0) return null;
  const scheduled = contents.find((c) => c.publishOn === today);
  if (scheduled) return scheduled;
  const pool = contents.filter((c) => !c.publishOn);
  const list = pool.length > 0 ? pool : contents;
  const index = ((daysBetween(EPOCH, today) % list.length) + list.length) % list.length;
  return list[index];
}

export function loc<T>(value: Localized<T>, lang: Lang): T {
  return value[lang] ?? value.fr;
}
