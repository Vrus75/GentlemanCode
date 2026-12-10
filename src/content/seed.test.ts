import { pickDailyContent } from '@/domain/content';
import { PILLARS } from '@/domain/types';

import { SEED_CONTENTS } from './seed';

describe('contenus de démonstration', () => {
  it('couvrent les six piliers', () => {
    expect(new Set(SEED_CONTENTS.map((c) => c.pillar))).toEqual(new Set(PILLARS));
  });

  it.each(SEED_CONTENTS.map((c) => [c.id, c] as const))('%s est complet en FR et EN avec un quiz de 3 questions', (_, c) => {
    for (const field of [c.title, c.rule, c.body, c.challenge]) {
      expect(field.fr.length).toBeGreaterThan(5);
      expect(field.en.length).toBeGreaterThan(5);
    }
    expect(c.quiz).toHaveLength(3);
    for (const q of c.quiz) {
      expect(q.options.fr).toHaveLength(q.options.en.length);
      expect(q.answerIndex).toBeLessThan(q.options.fr.length);
    }
  });

  it('change de contenu chaque jour et privilégie un contenu programmé', () => {
    const a = pickDailyContent(SEED_CONTENTS, '2026-12-10');
    const b = pickDailyContent(SEED_CONTENTS, '2026-12-11');
    expect(a?.id).not.toBe(b?.id);
    const scheduled = { ...SEED_CONTENTS[0], id: 'noel', publishOn: '2026-12-25' };
    expect(pickDailyContent([...SEED_CONTENTS, scheduled], '2026-12-25')?.id).toBe('noel');
    expect(pickDailyContent([...SEED_CONTENTS, scheduled], '2026-12-26')?.id).not.toBe('noel');
  });
});
