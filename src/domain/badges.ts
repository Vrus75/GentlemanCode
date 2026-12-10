/** Les 20 premiers badges du MVP. Les libellés sont dans les fichiers i18n (badges.<id>). */
import { countOf, longestStrictStreak, rankFor, totalPoints } from './gamification';
import { ActionEvent, PILLARS, Pillar } from './types';

export interface BadgeStats {
  points: number;
  referrals: number;
  challenges: number;
  quizzes: number;
  proofs: number;
  shares: number;
  longestStreak: number;
  activeDays: number;
  challengesByPillar: Record<Pillar, number>;
  rankLevel: number;
  anyAction: boolean;
}

export function badgeStats(events: ActionEvent[]): BadgeStats {
  const points = totalPoints(events);
  const referrals = countOf(events, 'referral');
  const challengesByPillar = Object.fromEntries(PILLARS.map((p) => [p, 0])) as Record<Pillar, number>;
  for (const e of events) if (e.type === 'challenge' && e.pillar) challengesByPillar[e.pillar]++;
  return {
    points,
    referrals,
    challenges: countOf(events, 'challenge'),
    quizzes: countOf(events, 'quiz'),
    proofs: countOf(events, 'proof'),
    shares: countOf(events, 'share'),
    longestStreak: longestStrictStreak(events),
    activeDays: new Set(events.filter((e) => ['read', 'quiz', 'challenge'].includes(e.type)).map((e) => e.day)).size,
    challengesByPillar,
    rankLevel: rankFor(points, referrals).level,
    anyAction: events.length > 0,
  };
}

export interface BadgeDef {
  id: string;
  pillar?: Pillar;
  earned: (s: BadgeStats) => boolean;
}

const pillarBadge = (pillar: Pillar): BadgeDef => ({
  id: `${pillar}_3`,
  pillar,
  earned: (s) => s.challengesByPillar[pillar] >= 3,
});

export const BADGES: BadgeDef[] = [
  { id: 'first_step', earned: (s) => s.anyAction },
  { id: 'first_challenge', earned: (s) => s.challenges >= 1 },
  { id: 'quiz_ace', earned: (s) => s.quizzes >= 5 },
  { id: 'week_streak', earned: (s) => s.longestStreak >= 7 },
  { id: 'month_streak', earned: (s) => s.longestStreak >= 30 },
  { id: 'proof_1', earned: (s) => s.proofs >= 1 },
  { id: 'proof_10', earned: (s) => s.proofs >= 10 },
  ...PILLARS.map(pillarBadge),
  { id: 'all_pillars', earned: (s) => PILLARS.every((p) => s.challengesByPillar[p] >= 1) },
  { id: 'sharer', earned: (s) => s.shares >= 1 },
  { id: 'ambassador', earned: (s) => s.referrals >= 1 },
  { id: 'rank_2', earned: (s) => s.rankLevel >= 2 },
  { id: 'rank_3', earned: (s) => s.rankLevel >= 3 },
  { id: 'days_30', earned: (s) => s.activeDays >= 30 },
  { id: 'points_1000', earned: (s) => s.points >= 1000 },
];

export function earnedBadges(events: ActionEvent[]): string[] {
  const stats = badgeStats(events);
  return BADGES.filter((b) => b.earned(stats)).map((b) => b.id);
}
