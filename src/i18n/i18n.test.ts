import en from './en';
import fr from './fr';

function keys(obj: object, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === 'object' && !Array.isArray(v) ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`],
  );
}

describe('traductions', () => {
  it('ont exactement les mêmes clés en français et en anglais', () => {
    expect(keys(en).sort()).toEqual(keys(fr).sort());
  });

  it('ont les mêmes variables dans chaque texte', () => {
    const vars = (s: unknown) => (typeof s === 'string' ? (s.match(/{{\w+}}/g) ?? []).sort() : []);
    const get = (o: object, path: string) => path.split('.').reduce<any>((acc, k) => acc?.[k], o);
    for (const k of keys(fr)) expect([k, vars(get(en, k))]).toEqual([k, vars(get(fr, k))]);
  });

  it('ont 4 réponses par question d’accueil dans les deux langues', () => {
    for (const q of Object.values(fr.onboarding.questions)) expect(q.answers).toHaveLength(4);
    for (const q of Object.values(en.onboarding.questions)) expect(q.answers).toHaveLength(4);
  });
});
