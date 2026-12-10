/**
 * Lancer avec : npm run test:sql (runner intégré de Node, PGlite ne tourne pas sous Jest).
 *
 * Teste la migration Supabase sur un vrai Postgres (PGlite, en mémoire),
 * avec un faux schéma `auth` qui reproduit auth.uid() et les rôles de Supabase.
 */
import { PGlite } from '@electric-sql/pglite';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { after as afterAll, before as beforeAll, describe, it } from 'node:test';

const __dirname = import.meta.dirname;

/** Petit équivalent de expect() de Jest au-dessus de node:assert. */
function expect(actual: unknown) {
  return {
    toBe: (v: unknown) => assert.equal(actual, v),
    toEqual: (v: unknown) => assert.deepEqual(actual, v),
    toMatch: (re: RegExp) => assert.match(String(actual), re),
    toHaveLength: (n: number) => assert.equal((actual as unknown[]).length, n),
  };
}

const ALICE = '00000000-0000-0000-0000-00000000000a';
const BOB = '00000000-0000-0000-0000-00000000000b';

const AUTH_STUB = `
  create role anon nologin;
  create role authenticated nologin;
  create schema auth;
  grant usage on schema auth to anon, authenticated;
  create table auth.users (id uuid primary key);
  create function auth.uid() returns uuid language sql stable as $$
    select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
  $$;
  grant usage on schema public to anon, authenticated;
`;

let db: PGlite;

async function as<T>(user: string | null, fn: () => Promise<T>): Promise<T> {
  await db.exec(user ? `set role authenticated; set request.jwt.claim.sub = '${user}';` : `set role anon; set request.jwt.claim.sub = '';`);
  try {
    return await fn();
  } finally {
    await db.exec(`reset role; reset request.jwt.claim.sub;`);
  }
}

const today = () => db.query<{ d: string }>(`select current_date::text as d`).then((r) => r.rows[0].d);
const insertAction = (type: string, day: string, extra = '') =>
  db.query(`insert into public.user_actions (user_id, type, day${extra ? ', content_id' : ''}) values (auth.uid(), '${type}', '${day}'${extra ? `, '${extra}'` : ''}) returning points`);
const errorOf = async (p: Promise<unknown>) => {
  try {
    await p;
    return null;
  } catch (e) {
    return (e as Error).message;
  }
};

beforeAll(async () => {
  db = new PGlite();
  await db.exec(AUTH_STUB);
  const dir = join(__dirname, 'migrations');
  for (const file of readdirSync(dir).sort()) await db.exec(readFileSync(join(dir, file), 'utf8'));
  await db.exec(readFileSync(join(__dirname, 'seed.sql'), 'utf8'));
  await db.exec(`insert into auth.users values ('${ALICE}'), ('${BOB}');`);
});

afterAll(async () => {
  await db?.close();
});

describe('configuration et contenus', () => {
  it('expose le prix de l’abonnement aux visiteurs, modifiable côté serveur', async () => {
    const before = await as(null, () => db.query<{ subscription_price: string }>('select subscription_price from public.app_config'));
    expect(before.rows[0].subscription_price).toBe('2.99');
    await db.exec(`update public.app_config set subscription_price = 3.49`);
    const after = await as(null, () => db.query<{ subscription_price: string }>('select subscription_price from public.app_config'));
    expect(after.rows[0].subscription_price).toBe('3.49');
    await db.exec(`update public.app_config set subscription_price = 2.99`);
  });

  it('ne laisse pas un utilisateur changer le prix', async () => {
    const err = await as(ALICE, () => errorOf(db.query(`update public.app_config set subscription_price = 0.01`)));
    expect(err).toMatch(/permission denied/);
  });

  it('charge les contenus bilingues pour les membres seulement', async () => {
    const member = await as(ALICE, () => db.query<{ n: number }>(`select count(*)::int as n from public.contents where title ? 'en'`));
    expect(member.rows[0].n).toBe(7);
    const visitor = await as(null, () => errorOf(db.query(`select * from public.contents`)));
    expect(visitor).toMatch(/permission denied/);
  });

  it('refuse un contenu sans traduction anglaise', async () => {
    const err = await errorOf(
      db.query(`insert into public.contents (id, pillar, format, title, rule, body, challenge) values ('x', 'style', 'article', '{"fr":"a"}', '{"fr":"a","en":"a"}', '{"fr":"a","en":"a"}', '{"fr":"a","en":"a"}')`),
    );
    expect(err).toMatch(/check constraint/);
  });
});

describe('profils et sécurité', () => {
  it('crée son profil et ne voit pas celui des autres', async () => {
    await as(ALICE, () => db.query(`insert into public.profiles (id, display_name, referral_code) values (auth.uid(), 'Alice', 'ALCE22')`));
    await as(BOB, () => db.query(`insert into public.profiles (id, display_name, referral_code) values (auth.uid(), 'Bob', 'BRAVE3')`));
    const seen = await as(BOB, () => db.query<{ display_name: string }>(`select display_name from public.profiles`));
    expect(seen.rows.map((r) => r.display_name)).toEqual(['Bob']);
  });

  it('interdit de créer un profil pour quelqu’un d’autre', async () => {
    const err = await as(BOB, () => errorOf(db.query(`insert into public.profiles (id, referral_code) values ('${ALICE}', 'ZZZZZ2')`)));
    expect(err).toMatch(/row-level security/);
  });

  it('valide un code de parrainage existant et refuse un code inconnu', async () => {
    const bad = await as(BOB, () => errorOf(db.query(`update public.profiles set referred_by = 'NAPE22' where id = auth.uid()`)));
    expect(bad).toMatch(/foreign key/);
    await as(BOB, () => db.query(`update public.profiles set referred_by = 'ALCE22' where id = auth.uid()`));
    const r = await as(BOB, () => db.query<{ referred_by: string }>(`select referred_by from public.profiles`));
    expect(r.rows[0].referred_by).toBe('ALCE22');
  });

  it('empêche de changer de parrain, de code ou de se déclarer récompensé', async () => {
    await as(BOB, () => db.query(`update public.profiles set referred_by = null, referral_code = 'HACKED', referral_rewarded = true where id = auth.uid()`));
    const r = await db.query<{ referred_by: string; referral_code: string; referral_rewarded: boolean }>(`select referred_by, referral_code, referral_rewarded from public.profiles where id = '${BOB}'`);
    expect(r.rows[0]).toEqual({ referred_by: 'ALCE22', referral_code: 'BRAVE3', referral_rewarded: false });
  });
});

describe('barème appliqué par le serveur', () => {
  it('fixe les points quel que soit ce que l’app envoie', async () => {
    const day = await today();
    const r = await as(ALICE, () => db.query<{ points: number }>(`insert into public.user_actions (user_id, type, day, points) values (auth.uid(), 'read', '${day}', 99999) returning points`));
    expect(r.rows[0].points).toBe(10);
  });

  it('limite la lecture à une fois par jour', async () => {
    const day = await today();
    const err = await as(ALICE, () => errorOf(insertAction('read', day)));
    expect(err).toMatch(/duplicate key/);
  });

  it('exige le défi avant la preuve', async () => {
    const day = await today();
    expect(await as(ALICE, () => errorOf(insertAction('proof', day)))).toMatch(/challenge required/);
    await as(ALICE, () => insertAction('challenge', day));
    const r = await as(ALICE, () => insertAction('proof', day));
    expect(r.rows[0]).toEqual({ points: 25 });
  });

  it('refuse les dates trop anciennes (pas de rattrapage de points)', async () => {
    expect(await as(ALICE, () => errorOf(insertAction('read', '2020-01-01')))).toMatch(/day out of range/);
  });

  it('interdit à l’app de s’attribuer un parrainage', async () => {
    const day = await today();
    expect(await as(ALICE, () => errorOf(insertAction('referral', day)))).toMatch(/granted by the server/);
  });

  it('limite le partage à une fois par semaine', async () => {
    const day = await today();
    await as(ALICE, () => insertAction('share', day));
    expect(await as(ALICE, () => errorOf(insertAction('share', day)))).toMatch(/this week/);
  });

  it('refuse un bonus de série non mérité', async () => {
    const day = await today();
    expect(await as(ALICE, () => errorOf(insertAction('streak_bonus', day)))).toMatch(/streak not reached/);
  });

  it('accorde le bonus de série après 7 jours actifs', async () => {
    const day = await today();
    // Historique inséré par le serveur (rôle propriétaire) : 6 jours précédents
    for (let i = 1; i <= 6; i++) {
      await db.query(`insert into public.user_actions (user_id, type, day) values ('${ALICE}', 'read', current_date - ${i})`);
    }
    const r = await as(ALICE, () => insertAction('streak_bonus', day));
    expect(r.rows[0]).toEqual({ points: 100 });
  });

  it('ne montre à chacun que ses propres actions', async () => {
    const r = await as(BOB, () => db.query(`select * from public.user_actions`));
    expect(r.rows).toHaveLength(0);
  });
});

describe('parrainage', () => {
  it('verse 200 points au parrain quand le filleul atteint 500 points, une seule fois', async () => {
    const day = await today();
    const aliceBefore = await db.query<{ n: number }>(`select count(*)::int as n from public.user_actions where user_id = '${ALICE}' and type = 'referral'`);
    expect(aliceBefore.rows[0].n).toBe(0);

    // Historique de Bob : 495 points (posés directement par le serveur pour le test).
    await db.query(`insert into public.user_actions (user_id, type, day) values ('${BOB}', 'challenge', current_date - 1)`);
    await db.query(`update public.user_actions set points = 495 where user_id = '${BOB}'`);

    await as(BOB, () => insertAction('read', day)); // 495 + 10 = 505
    const aliceAfter = await db.query<{ points: number }>(`select points from public.user_actions where user_id = '${ALICE}' and type = 'referral'`);
    expect(aliceAfter.rows).toEqual([{ points: 200 }]);

    await as(BOB, () => insertAction('quiz', day));
    const again = await db.query<{ n: number }>(`select count(*)::int as n from public.user_actions where user_id = '${ALICE}' and type = 'referral'`);
    expect(again.rows[0].n).toBe(1);
  });
});
