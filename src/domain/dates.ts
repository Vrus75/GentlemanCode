/** Utilitaires de dates en "jour local" (YYYY-MM-DD), sans dépendance. */

export function toDay(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDay(day: string): Date {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d, 12); // midi : évite les pièges des changements d'heure
}

export function addDays(day: string, n: number): string {
  const date = parseDay(day);
  date.setDate(date.getDate() + n);
  return toDay(date);
}

export function daysBetween(a: string, b: string): number {
  return Math.round((parseDay(b).getTime() - parseDay(a).getTime()) / 86_400_000);
}

/** Clé de semaine ISO, ex. "2026-W50" (semaine du lundi au dimanche). */
export function isoWeekKey(day: string): string {
  const date = parseDay(day);
  const dow = (date.getDay() + 6) % 7; // lundi = 0
  date.setDate(date.getDate() - dow + 3); // jeudi de la semaine
  const year = date.getFullYear();
  const jan4 = new Date(year, 0, 4, 12);
  const week = 1 + Math.round(((date.getTime() - jan4.getTime()) / 86_400_000 - 3 + ((jan4.getDay() + 6) % 7)) / 7);
  return `${year}-W${String(week).padStart(2, '0')}`;
}

export function isSunday(day: string): boolean {
  return parseDay(day).getDay() === 0;
}
