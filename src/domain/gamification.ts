/**
 * Règles de gamification du niveau de gentleman (document de cadrage).
 * Module pur : aucune dépendance à React, au stockage ou au réseau.
 * Le même barème est appliqué côté serveur (trigger Supabase) pour que
 * les points ne puissent pas être falsifiés depuis l'app.
 */
import { addDays, isoWeekKey } from './dates';
import { ActionEvent, ActionType, PILLARS, Pillar } from './types';

export const POINTS: Record<ActionType, number> = {
  read: 10,
  quiz: 15,
  challenge: 25,
  proof: 25,
  streak_bonus: 100,
  share: 20,
  referral: 200,
};

export interface Rank {
  key: 'apprentice' | 'man_of_word' | 'man_of_taste' | 'gentleman' | 'accomplished' | 'mentor';
  level: number;
  minPoints: number;
  minReferrals: number;
}

export const RANKS: Rank[] = [
  { key: 'apprentice', level: 1, minPoints: 0, minReferrals: 0 },
  { key: 'man_of_word', level: 2, minPoints: 500, minReferrals: 0 },
  { key: 'man_of_taste', level: 3, minPoints: 1500, minReferrals: 0 },
  { key: 'gentleman', level: 4, minPoints: 4000, minReferrals: 0 },
  { key: 'accomplished', level: 5, minPoints: 9000, minReferrals: 0 },
  { key: 'mentor', level: 6, minPoints: 15000, minReferrals: 3 },
];

/** Actions qui comptent comme « jour actif » pour la série. */
const ACTIVE_TYPES: ActionType[] = ['read', 'quiz', 'challenge'];
const DAILY_LIMITED: ActionType[] = ['read', 'quiz', 'challenge', 'proof'];
export const STREAK_BONUS_EVERY = 7;

export function totalPoints(events: ActionEvent[]): number {
  return events.reduce((sum, e) => sum + e.points, 0);
}

export function countOf(events: ActionEvent[], type: ActionType): number {
  return events.filter((e) => e.type === type).length;
}

export function rankFor(points: number, referrals = 0): Rank {
  let current = RANKS[0];
  for (const rank of RANKS) {
    if (points >= rank.minPoints && referrals >= rank.minReferrals) current = rank;
  }
  return current;
}

export function nextRank(rank: Rank): Rank | null {
  return RANKS.find((r) => r.level === rank.level + 1) ?? null;
}

/** Progression (0 à 1) vers le rang suivant. */
export function rankProgress(points: number, referrals = 0): { rank: Rank; next: Rank | null; ratio: number; remaining: number } {
  const rank = rankFor(points, referrals);
  const next = nextRank(rank);
  if (!next) return { rank, next, ratio: 1, remaining: 0 };
  const span = next.minPoints - rank.minPoints;
  const ratio = Math.max(0, Math.min(1, (points - rank.minPoints) / span));
  return { rank, next, ratio, remaining: Math.max(0, next.minPoints - points) };
}

function activeDays(events: ActionEvent[]): Set<string> {
  return new Set(events.filter((e) => ACTIVE_TYPES.includes(e.type)).map((e) => e.day));
}

export interface StreakInfo {
  current: number;
  /** Le joker de la semaine en cours est-il encore disponible ? */
  jokerAvailable: boolean;
  activeToday: boolean;
}

/**
 * Série de jours consécutifs. Un « joker » par semaine ISO pardonne un jour
 * manqué, à condition que la veille de ce jour soit active.
 * Si aujourd'hui n'est pas encore joué, la série d'hier reste affichée.
 */
export function computeStreak(events: ActionEvent[], today: string): StreakInfo {
  const days = activeDays(events);
  const activeToday = days.has(today);
  const jokerWeeks = new Set<string>();
  let cursor = activeToday ? today : addDays(today, -1);
  let streak = 0;
  for (let guard = 0; guard < 3660; guard++) {
    if (days.has(cursor)) {
      streak++;
      cursor = addDays(cursor, -1);
      continue;
    }
    const week = isoWeekKey(cursor);
    const previous = addDays(cursor, -1);
    if (!jokerWeeks.has(week) && days.has(previous)) {
      jokerWeeks.add(week);
      cursor = previous;
      continue;
    }
    break;
  }
  return { current: streak, jokerAvailable: !jokerWeeks.has(isoWeekKey(today)), activeToday };
}

/** Plus longue série sans joker (pour les badges). */
export function longestStrictStreak(events: ActionEvent[]): number {
  const days = [...activeDays(events)].sort();
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const day of days) {
    run = prev && addDays(prev, 1) === day ? run + 1 : 1;
    best = Math.max(best, run);
    prev = day;
  }
  return best;
}

export type RejectReason = 'already_done_today' | 'already_done_this_week' | 'challenge_required';

export interface ActionRequest {
  type: Exclude<ActionType, 'streak_bonus'>;
  contentId?: string;
  pillar?: Pillar;
}

export function canPerform(events: ActionEvent[], request: ActionRequest, today: string): RejectReason | null {
  if (DAILY_LIMITED.includes(request.type) && events.some((e) => e.type === request.type && e.day === today)) {
    return 'already_done_today';
  }
  if (request.type === 'proof' && !events.some((e) => e.type === 'challenge' && e.day === today)) {
    return 'challenge_required';
  }
  if (request.type === 'share') {
    const week = isoWeekKey(today);
    if (events.some((e) => e.type === 'share' && isoWeekKey(e.day) === week)) return 'already_done_this_week';
  }
  return null;
}

let idCounter = 0;
export function newEventId(): string {
  idCounter = (idCounter + 1) % 1_000_000;
  return `${Date.now().toString(36)}-${idCounter.toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Applique une action : renvoie les nouveaux événements (dont un éventuel
 * bonus de série) ou la raison du refus.
 */
export function applyAction(
  events: ActionEvent[],
  request: ActionRequest,
  today: string,
): { ok: true; added: ActionEvent[] } | { ok: false; reason: RejectReason } {
  const reason = canPerform(events, request, today);
  if (reason) return { ok: false, reason };

  const event: ActionEvent = {
    id: newEventId(),
    type: request.type,
    day: today,
    contentId: request.contentId,
    pillar: request.pillar,
    points: POINTS[request.type],
  };
  const added: ActionEvent[] = [event];
  const after = [...events, event];

  const wasActive = activeDays(events).has(today);
  if (!wasActive && ACTIVE_TYPES.includes(request.type)) {
    const { current } = computeStreak(after, today);
    const bonusToday = after.some((e) => e.type === 'streak_bonus' && e.day === today);
    if (current > 0 && current % STREAK_BONUS_EVERY === 0 && !bonusToday) {
      added.push({ id: newEventId(), type: 'streak_bonus', day: today, points: POINTS.streak_bonus });
    }
  }
  return { ok: true, added };
}

/** Niveau 0-100 par pilier : niveau de départ + points gagnés sur ce pilier. */
export function pillarLevels(events: ActionEvent[], baseline: Record<Pillar, number>): Record<Pillar, number> {
  const result = {} as Record<Pillar, number>;
  for (const pillar of PILLARS) {
    const earned = events.filter((e) => e.pillar === pillar).reduce((s, e) => s + e.points, 0);
    result[pillar] = Math.min(100, Math.round((baseline[pillar] ?? 0) + earned / 10));
  }
  return result;
}

export function weakestPillar(levels: Record<Pillar, number>): Pillar {
  return PILLARS.reduce((weakest, p) => (levels[p] < levels[weakest] ? p : weakest), PILLARS[0]);
}

/** Bilan de la semaine (affiché le dimanche). */
export function weeklyReview(events: ActionEvent[], today: string, baseline: Record<Pillar, number>) {
  const week = isoWeekKey(today);
  const thisWeek = events.filter((e) => isoWeekKey(e.day) === week);
  return {
    points: totalPoints(thisWeek),
    challenges: countOf(thisWeek, 'challenge'),
    activeDays: activeDays(thisWeek).size,
    weakest: weakestPillar(pillarLevels(events, baseline)),
  };
}

/** Niveau de départ par pilier, à partir des 5 réponses d'accueil (0 à 3). */
export const ONBOARDING_QUESTIONS: { key: string; pillars: Pillar[] }[] = [
  { key: 'style', pillars: ['style'] },
  { key: 'manners', pillars: ['manners'] },
  { key: 'character', pillars: ['character'] },
  { key: 'family', pillars: ['family'] },
  { key: 'drive', pillars: ['success', 'body'] },
];

export function baselineFromAnswers(answers: number[]): Record<Pillar, number> {
  const baseline = Object.fromEntries(PILLARS.map((p) => [p, 10])) as Record<Pillar, number>;
  ONBOARDING_QUESTIONS.forEach((q, i) => {
    const answer = Math.max(0, Math.min(3, answers[i] ?? 0));
    for (const pillar of q.pillars) baseline[pillar] = 10 + answer * 15;
  });
  return baseline;
}
