/**
 * Génère supabase/seed.sql à partir des contenus de démonstration (src/content/seed.ts).
 * Usage : node --experimental-strip-types scripts/generate-seed.mjs
 */
import { writeFileSync } from 'node:fs';

const { SEED_CONTENTS } = await import('../src/content/seed.ts');
const q = (v) => (v == null ? 'null' : `'${String(v).replace(/'/g, "''")}'`);
const j = (v) => `${q(JSON.stringify(v))}::jsonb`;
const rows = SEED_CONTENTS.map(
  (c) =>
    `  (${q(c.id)}, ${q(c.pillar)}, ${q(c.format)}, ${q(c.mediaUrl)}, ${c.publishOn ? q(c.publishOn) : 'null'}, ${
      c.niches ? `array[${c.niches.map(q).join(', ')}]::public.niche[]` : 'null'
    }, ${j(c.title)}, ${j(c.rule)}, ${j(c.body)}, ${j(c.challenge)}, ${j(c.quiz)})`,
);
const sql = `-- Généré par scripts/generate-seed.mjs : ne pas modifier à la main.
insert into public.contents (id, pillar, format, media_url, publish_on, niches, title, rule, body, challenge, quiz) values
${rows.join(',\n')}
on conflict (id) do update set
  pillar = excluded.pillar, format = excluded.format, media_url = excluded.media_url, publish_on = excluded.publish_on,
  niches = excluded.niches, title = excluded.title, rule = excluded.rule, body = excluded.body,
  challenge = excluded.challenge, quiz = excluded.quiz;
`;
writeFileSync(new URL('../supabase/seed.sql', import.meta.url), sql);
console.log(`supabase/seed.sql : ${rows.length} contenus`);
