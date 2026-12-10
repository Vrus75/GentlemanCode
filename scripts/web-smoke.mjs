/**
 * Test de bout en bout sur la version web exportée (dist/) :
 * parcourt l'accueil, la boucle quotidienne, la progression, le profil,
 * l'abonnement et la carte de rang, puis enregistre des captures.
 *
 * Usage : npx expo export -p web && node scripts/web-smoke.mjs [dossier-captures]
 * Variable CHROME_PATH pour indiquer le navigateur (par défaut google-chrome).
 */
import { createReadStream, existsSync, mkdirSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, resolve } from 'node:path';
import { chromium } from 'playwright-core';

const root = resolve('dist');
const out = resolve(process.argv[2] ?? 'screenshots');
mkdirSync(out, { recursive: true });

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.ttf': 'font/ttf', '.png': 'image/png', '.ico': 'image/x-icon', '.json': 'application/json' };
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let file = join(root, path);
  if (!file.startsWith(root) || !existsSync(file) || statSync(file).isDirectory()) file = join(root, 'index.html');
  res.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' });
  createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(4173, r));

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'fr-FR' });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

const shot = async (name) => {
  await page.waitForTimeout(400);
  await page.screenshot({ path: join(out, `${name}.png`), fullPage: true });
  console.log('capture', name);
};
const tap = (id) => page.getByTestId(id).click();
const expectText = async (text) => {
  await page.getByText(text, { exact: false }).first().waitFor({ timeout: 8000 });
};

try {
  await page.goto('http://localhost:4173/');
  await page.getByTestId('onboarding-welcome').waitFor({ timeout: 20000 });
  await expectText('Gentleman Code');
  await shot('01-accueil');

  await tap('start');
  await page.getByTestId('onboarding-niche').waitFor();
  await tap('niche-in_laws');
  await shot('02-niche');
  await tap('continue');

  for (let q = 0; q < 5; q++) {
    await page.getByTestId(`onboarding-q${q}`).waitFor();
    if (q === 0) await shot('03-question');
    await tap(`answer-${q % 4}`);
  }
  await page.getByTestId('onboarding-final').waitFor();
  await page.getByTestId('name-input').fill('Thomas');
  await shot('04-derniere-etape');
  await tap('enter');

  await page.getByTestId('today-screen').waitFor({ timeout: 10000 });
  await expectText('Bonjour Thomas');
  await shot('05-aujourdhui');

  await tap('mark-read');
  await expectText('+10 points');
  // Quiz : une mauvaise réponse d'abord, puis les bonnes
  const quizSize = await page.locator('[data-testid^="quiz-"][data-testid$="-0"]').count();
  for (let q = 0; q < quizSize; q++) await tap(`quiz-${q}-2`);
  await tap('quiz-submit');
  const failed = await page.getByTestId('quiz-failed').isVisible().catch(() => false);
  console.log('quiz avec réponses au hasard échoué :', failed);
  // Les bonnes réponses sont lues depuis le bundle de contenu via l'état "correct" : on essaie chaque option.
  for (let q = 0; q < quizSize; q++) {
    for (let o = 0; o < 3; o++) {
      await tap(`quiz-${q}-${o}`);
      await tap('quiz-submit');
      if (await page.getByText('Quiz réussi').isVisible().catch(() => false)) break;
      const border = await page.getByTestId(`quiz-${q}-${o}`).evaluate((el) => getComputedStyle(el).borderTopColor);
      if (border === 'rgb(47, 107, 79)') break; // vert = bonne réponse
    }
    if (await page.getByText('Quiz réussi').isVisible().catch(() => false)) break;
  }
  await expectText('Quiz réussi');
  await tap('challenge-done');
  await page.getByTestId('proof-input').fill('J’ai envoyé un message à ma belle-mère pour prendre de ses nouvelles.');
  await tap('proof-submit');
  await page.getByTestId('all-done').waitFor();
  await page.waitForTimeout(2300);
  await shot('06-journee-complete');

  await page.getByText('Progression').last().click();
  await page.getByTestId('progress-screen').waitFor();
  await expectText('75');
  await shot('07-progression');

  await tap('open-rank-card');
  await page.getByTestId('rank-card').waitFor();
  await shot('08-carte-de-rang');
  await page.getByText('Fermer').click();

  await page.getByText('Profil').last().click();
  await page.getByTestId('profile-screen').waitFor();
  await expectText('2,99');
  await shot('09-profil');

  await tap('open-paywall');
  await page.getByTestId('paywall-screen').waitFor();
  await tap('subscribe');
  await page.getByTestId('paywall-notice').waitFor();
  await shot('10-abonnement');
  await page.getByText('Plus tard').click();

  await page.getByTestId('profile-screen').waitFor();
  await tap('pill-lang-en');
  await expectText('Profile');
  await page.getByText('Today').last().click();
  await expectText('Good day, Thomas');
  await shot('11-today-en');

  // La progression survit à un rechargement (stockage local)
  await page.reload();
  await page.getByTestId('today-screen').waitFor({ timeout: 15000 });
  await expectText('Day complete');
  console.log('rechargement : progression conservée');

  const fatal = errors.filter((e) => !/favicon|DevTools|Download the React DevTools/i.test(e));
  if (fatal.length) {
    console.error('Erreurs console :', fatal);
    process.exitCode = 1;
  } else {
    console.log('OK : parcours complet sans erreur console');
  }
} catch (error) {
  await page.screenshot({ path: join(out, 'echec.png'), fullPage: true }).catch(() => undefined);
  console.error('ÉCHEC', error.message, errors);
  process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
}
