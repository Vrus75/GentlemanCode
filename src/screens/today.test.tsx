import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { SEED_CONTENTS } from '@/content/seed';
import { pickDailyContent } from '@/domain/content';
import i18n from '@/i18n';
import { AppProvider } from '@/state/app-store';
import { MemoryRepository, testProfile } from '@/test/memory-repository';

import { TodayScreen } from './today';

// Un jeudi : pas de bilan du dimanche
const NOW = new Date(2026, 11, 10, 9, 0);
const content = pickDailyContent(SEED_CONTENTS, '2026-12-10')!;

async function setup(repo = new MemoryRepository(testProfile())) {
  await render(
    <AppProvider repository={repo} now={() => NOW}>
      <TodayScreen />
    </AppProvider>,
  );
  return repo;
}

beforeEach(async () => {
  await i18n.changeLanguage('fr');
});

describe('Aujourd’hui', () => {
  it('affiche le contenu du jour en français', async () => {
    await setup();
    expect(await screen.findByText('Bonjour Thomas')).toBeTruthy();
    expect(screen.getByText(content.title.fr)).toBeTruthy();
    expect(screen.getByText(content.rule.fr)).toBeTruthy();
  });

  it('déroule la boucle quotidienne complète et compte 75 points', async () => {
    const repo = await setup();
    await screen.findByTestId('content-card');

    await fireEvent.press(screen.getByTestId('mark-read'));
    await waitFor(() => expect(screen.getByText('Lu')).toBeTruthy());

    // Mauvaises réponses d'abord : le quiz échoue sans donner de points
    const wrong = (i: number) => (content.quiz[i].answerIndex + 1) % 3;
    for (let i = 0; i < content.quiz.length; i++) await fireEvent.press(screen.getByTestId(`quiz-${i}-${wrong(i)}`));
    await fireEvent.press(screen.getByTestId('quiz-submit'));
    expect(await screen.findByTestId('quiz-failed')).toBeTruthy();

    for (let i = 0; i < content.quiz.length; i++) await fireEvent.press(screen.getByTestId(`quiz-${i}-${content.quiz[i].answerIndex}`));
    await fireEvent.press(screen.getByTestId('quiz-submit'));
    expect(await screen.findByText('Quiz réussi')).toBeTruthy();

    await fireEvent.press(screen.getByTestId('challenge-done'));
    await fireEvent.changeText(await screen.findByTestId('proof-input'), 'J’ai noté mon rituel du dimanche.');
    await fireEvent.press(screen.getByTestId('proof-submit'));

    expect(await screen.findByTestId('all-done')).toBeTruthy();
    expect(repo.saved.map((e) => e.type)).toEqual(['read', 'quiz', 'challenge', 'proof']);
    expect(repo.saved.reduce((s, e) => s + e.points, 0)).toBe(75);
    expect(screen.getByText('75')).toBeTruthy();
  });

  it('passe en anglais', async () => {
    await setup();
    await screen.findByTestId('content-card');
    await act(() => i18n.changeLanguage('en'));
    expect(await screen.findByText('Good day, Thomas')).toBeTruthy();
    expect(screen.getByText(content.title.en)).toBeTruthy();
  });

  it('annule l’action si l’enregistrement échoue', async () => {
    const repo = new MemoryRepository(testProfile());
    repo.recordEvents = async () => {
      throw new Error('offline');
    };
    await setup(repo);
    await fireEvent.press(await screen.findByTestId('mark-read'));
    expect(await screen.findByText(/Vérifiez votre connexion/)).toBeTruthy();
    expect(screen.getByText('J’ai lu')).toBeTruthy();
  });
});
