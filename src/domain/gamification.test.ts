import { BADGES, earnedBadges } from './badges';
import { addDays, isoWeekKey } from './dates';
import {
  POINTS,
  applyAction,
  baselineFromAnswers,
  canPerform,
  computeStreak,
  pillarLevels,
  rankFor,
  rankProgress,
  totalPoints,
  weeklyReview,
} from './gamification';
import { ActionEvent, ActionType, PILLARS } from './types';

const ev = (type: ActionType, day: string, extra: Partial<ActionEvent> = {}): ActionEvent => ({
  id: `${type}-${day}-${Math.random()}`,
  type,
  day,
  points: POINTS[type],
  ...extra,
});

/** Jours actifs consécutifs se terminant à `end` inclus. */
const run = (end: string, length: number) =>
  Array.from({ length }, (_, i) => ev('read', addDays(end, -i)));

describe('barème et rangs', () => {
  it('suit le barème du cadrage', () => {
    expect(POINTS).toMatchObject({ read: 10, quiz: 15, challenge: 25, proof: 25, streak_bonus: 100, share: 20, referral: 200 });
  });

  it('attribue les rangs selon les seuils', () => {
    expect(rankFor(0).key).toBe('apprentice');
    expect(rankFor(499).key).toBe('apprentice');
    expect(rankFor(500).key).toBe('man_of_word');
    expect(rankFor(1500).key).toBe('man_of_taste');
    expect(rankFor(4000).key).toBe('gentleman');
    expect(rankFor(9000).key).toBe('accomplished');
  });

  it('exige des parrainages pour devenir Mentor', () => {
    expect(rankFor(20000, 0).key).toBe('accomplished');
    expect(rankFor(20000, 3).key).toBe('mentor');
  });

  it('calcule la progression vers le rang suivant', () => {
    const p = rankProgress(1000);
    expect(p.rank.key).toBe('man_of_word');
    expect(p.next?.key).toBe('man_of_taste');
    expect(p.ratio).toBeCloseTo(0.5);
    expect(p.remaining).toBe(500);
    expect(rankProgress(16000, 5).ratio).toBe(1);
  });
});

describe('limites quotidiennes', () => {
  const today = '2026-12-10';

  it('refuse une deuxième lecture le même jour', () => {
    const events = [ev('read', today)];
    expect(canPerform(events, { type: 'read' }, today)).toBe('already_done_today');
    expect(canPerform(events, { type: 'read' }, addDays(today, 1))).toBeNull();
  });

  it('exige le défi validé avant la preuve', () => {
    expect(canPerform([], { type: 'proof' }, today)).toBe('challenge_required');
    expect(canPerform([ev('challenge', today)], { type: 'proof' }, today)).toBeNull();
  });

  it('limite le partage à une fois par semaine', () => {
    const events = [ev('share', '2026-12-07')]; // lundi
    expect(canPerform(events, { type: 'share' }, '2026-12-13')).toBe('already_done_this_week'); // dimanche
    expect(canPerform(events, { type: 'share' }, '2026-12-14')).toBeNull(); // lundi suivant
  });

  it('ne limite pas les parrainages', () => {
    expect(canPerform([ev('referral', today)], { type: 'referral' }, today)).toBeNull();
  });
});

describe('séries et joker', () => {
  const today = '2026-12-10'; // jeudi

  it('compte les jours consécutifs', () => {
    expect(computeStreak(run(today, 5), today).current).toBe(5);
  });

  it("garde la série d'hier tant qu'aujourd'hui n'est pas joué", () => {
    const s = computeStreak(run(addDays(today, -1), 3), today);
    expect(s.current).toBe(3);
    expect(s.activeToday).toBe(false);
  });

  it('pardonne un jour manqué grâce au joker', () => {
    // actif lun, mar, (mer manqué), jeu
    const events = [ev('read', '2026-12-07'), ev('read', '2026-12-08'), ev('read', '2026-12-10')];
    const s = computeStreak(events, today);
    expect(s.current).toBe(3);
    expect(s.jokerAvailable).toBe(false);
  });

  it('casse la série après deux jours manqués la même semaine', () => {
    const events = [ev('read', '2026-12-07'), ev('read', '2026-12-10')];
    expect(computeStreak(events, today).current).toBe(1);
  });

  it('accorde un joker par semaine ISO', () => {
    // manque le mer. 2 déc. (semaine 49) et le mer. 9 déc. (semaine 50)
    const days = ['2026-11-30', '2026-12-01', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06', '2026-12-07', '2026-12-08', '2026-12-10'];
    expect(isoWeekKey('2026-12-02')).not.toBe(isoWeekKey('2026-12-09'));
    expect(computeStreak(days.map((d) => ev('read', d)), today).current).toBe(9);
  });

  it('ajoute le bonus de 100 points au 7e jour', () => {
    const events = run(addDays(today, -1), 6);
    const result = applyAction(events, { type: 'read', contentId: 'c1', pillar: 'style' }, today);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.added.map((e) => e.type)).toEqual(['read', 'streak_bonus']);
      expect(totalPoints(result.added)).toBe(110);
    }
  });

  it("n'ajoute pas de second bonus le même jour", () => {
    const events = run(addDays(today, -1), 6);
    const first = applyAction(events, { type: 'read' }, today);
    if (!first.ok) throw new Error('refusé');
    const second = applyAction([...events, ...first.added], { type: 'quiz' }, today);
    expect(second.ok && second.added.map((e) => e.type)).toEqual(['quiz']);
  });
});

describe('piliers, bilan et accueil', () => {
  it('convertit les réponses d’accueil en niveaux de départ', () => {
    const b = baselineFromAnswers([0, 1, 2, 3, 2]);
    expect(b).toEqual({ style: 10, manners: 25, character: 40, family: 55, success: 40, body: 40 });
  });

  it('fait monter le pilier avec les points gagnés', () => {
    const base = baselineFromAnswers([0, 0, 0, 0, 0]);
    const levels = pillarLevels([ev('challenge', '2026-12-10', { pillar: 'style' }), ev('proof', '2026-12-10', { pillar: 'style' })], base);
    expect(levels.style).toBe(15);
    expect(levels.manners).toBe(10);
  });

  it('plafonne un pilier à 100', () => {
    const base = baselineFromAnswers([3, 3, 3, 3, 3]);
    const many = Array.from({ length: 100 }, (_, i) => ev('challenge', addDays('2026-01-01', i), { pillar: 'body' }));
    expect(pillarLevels(many, base).body).toBe(100);
  });

  it('produit le bilan de la semaine', () => {
    const base = baselineFromAnswers([3, 3, 3, 0, 3]);
    const review = weeklyReview([ev('challenge', '2026-12-08', { pillar: 'style' }), ev('read', '2026-12-01')], '2026-12-13', base);
    expect(review).toEqual({ points: 25, challenges: 1, activeDays: 1, weakest: 'family' });
  });
});

describe('badges', () => {
  it('définit exactement 20 badges uniques', () => {
    expect(BADGES).toHaveLength(20);
    expect(new Set(BADGES.map((b) => b.id)).size).toBe(20);
  });

  it('débloque les premiers badges', () => {
    const badges = earnedBadges([ev('challenge', '2026-12-10', { pillar: 'family' }), ev('proof', '2026-12-10', { pillar: 'family' })]);
    expect(badges).toEqual(expect.arrayContaining(['first_step', 'first_challenge', 'proof_1']));
    expect(badges).not.toContain('family_3');
  });

  it('débloque « tous les piliers » et la série de 7 jours', () => {
    const events = PILLARS.map((p, i) => ev('challenge', addDays('2026-12-01', i), { pillar: p }));
    events.push(ev('read', '2026-12-07'));
    const badges = earnedBadges(events);
    expect(badges).toContain('all_pillars');
    expect(badges).toContain('week_streak');
  });
});
