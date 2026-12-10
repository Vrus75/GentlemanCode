/**
 * Contenus de démonstration (une semaine, un par pilier + une règle belle-famille).
 * En production, ils viennent de la table `contents` de Supabase et sont
 * programmés depuis le tableau de bord (colonne publish_on).
 */
import type { DailyContent } from '@/domain/types';

export const SEED_CONTENTS: DailyContent[] = [
  {
    id: 'style-capsule-5',
    pillar: 'style',
    format: 'article',
    niches: ['seduction', 'general'],
    title: { fr: 'Les 5 pièces d’une garde-robe de base', en: 'The 5 pieces of a core wardrobe' },
    rule: {
      fr: 'Moins de vêtements, mieux choisis : chaque pièce doit aller avec trois autres.',
      en: 'Fewer clothes, better chosen: every piece should work with three others.',
    },
    body: {
      fr: 'Une chemise blanche bien coupée, un pantalon chino beige ou marine, un blazer bleu marine, un pull col rond en laine fine et une paire de chaussures en cuir marron. Avec ces cinq pièces, vous êtes juste dans presque toutes les situations : dîner, entretien, repas de famille. La coupe compte plus que la marque : les épaules du blazer s’arrêtent à vos épaules, le pantalon tombe sans plis sur la chaussure. Avant d’acheter, demandez-vous : avec quoi je le porte demain ?',
      en: 'A well-cut white shirt, beige or navy chinos, a navy blazer, a fine wool crew-neck sweater and a pair of brown leather shoes. With these five pieces you are right for almost any occasion: dinner, interview, family lunch. Fit matters more than the label: the blazer’s shoulders end at yours, the trousers fall onto the shoe without bunching. Before buying, ask yourself: what will I wear it with tomorrow?',
    },
    challenge: {
      fr: 'Ouvrez votre armoire et sortez une tenue complète avec ces bases. Retirez une pièce qui ne va avec rien.',
      en: 'Open your wardrobe and put together a full outfit from these basics. Remove one piece that goes with nothing.',
    },
    quiz: [
      {
        question: { fr: 'Qu’est-ce qui compte le plus dans un vêtement ?', en: 'What matters most in a garment?' },
        options: { fr: ['La marque', 'La coupe', 'Le prix'], en: ['The brand', 'The fit', 'The price'] },
        answerIndex: 1,
      },
      {
        question: { fr: 'Où doivent s’arrêter les épaules d’un blazer ?', en: 'Where should a blazer’s shoulders end?' },
        options: { fr: ['Au bout de vos épaules', 'Deux centimètres après', 'Sur le haut du bras'], en: ['At the end of your shoulders', 'Two centimetres past them', 'On the upper arm'] },
        answerIndex: 0,
      },
      {
        question: { fr: 'Une bonne pièce va avec combien d’autres ?', en: 'A good piece should match how many others?' },
        options: { fr: ['Une', 'Au moins trois', 'Aucune, elle se suffit'], en: ['One', 'At least three', 'None, it stands alone'] },
        answerIndex: 1,
      },
    ],
  },
  {
    id: 'manners-in-laws-dinner',
    pillar: 'manners',
    format: 'article',
    niches: ['in_laws'],
    title: { fr: 'Le repas chez ses beaux-parents : 5 règles', en: 'Dinner with the in-laws: 5 rules' },
    rule: {
      fr: 'On ne vient jamais les mains vides, et on repart en remerciant chacun.',
      en: 'Never arrive empty-handed, and leave by thanking everyone.',
    },
    body: {
      fr: '1. Arrivez à l’heure exacte, ni en avance ni avec plus de dix minutes de retard. 2. Apportez quelque chose de simple : fleurs, chocolats, une bonne bouteille si vous savez qu’on en boit. 3. Attendez que la maîtresse de maison commence à manger. 4. Posez des questions sur leur vie plutôt que de parler de vous : on se souvient de ceux qui écoutent. 5. Proposez d’aider à débarrasser, et envoyez un message de remerciement le lendemain. L’assurance ne vient pas du milieu d’où l’on vient, mais du respect qu’on montre.',
      en: '1. Arrive on time: not early, and no more than ten minutes late. 2. Bring something simple: flowers, chocolates, a good bottle if you know they drink. 3. Wait for the host to start eating. 4. Ask about their lives rather than talking about yourself: people remember those who listen. 5. Offer to help clear the table, and send a thank-you message the next day. Confidence does not come from where you grew up, but from the respect you show.',
    },
    challenge: {
      fr: 'Envoyez aujourd’hui un message à un membre de votre belle-famille (ou de votre famille) pour prendre de ses nouvelles.',
      en: 'Today, send a message to someone in your in-laws (or your own family) to ask how they are.',
    },
    quiz: [
      {
        question: { fr: 'Quand commence-t-on à manger ?', en: 'When do you start eating?' },
        options: { fr: ['Dès que l’assiette est servie', 'Quand la maîtresse de maison commence', 'Quand tout le monde est servi et a trinqué'], en: ['As soon as your plate is served', 'When the host starts', 'After everyone has toasted'] },
        answerIndex: 1,
      },
      {
        question: { fr: 'Le meilleur sujet de conversation ?', en: 'The best conversation topic?' },
        options: { fr: ['Votre travail', 'Leur vie et leurs passions', 'La politique'], en: ['Your job', 'Their lives and passions', 'Politics'] },
        answerIndex: 1,
      },
      {
        question: { fr: 'Le lendemain, on…', en: 'The next day, you…' },
        options: { fr: ['Ne dit rien', 'Envoie un remerciement', 'Rend l’invitation immédiatement'], en: ['Say nothing', 'Send a thank-you', 'Return the invitation at once'] },
        answerIndex: 1,
      },
    ],
  },
  {
    id: 'character-24h-rule',
    pillar: 'character',
    format: 'article',
    niches: ['general'],
    title: { fr: 'La règle des 24 heures', en: 'The 24-hour rule' },
    rule: {
      fr: 'On ne répond jamais par écrit sous le coup de la colère : on attend 24 heures.',
      en: 'Never reply in writing while angry: wait 24 hours.',
    },
    body: {
      fr: 'Un message écrit en colère reste. Le lendemain, vous aurez la même opinion, mais exprimée avec calme, et c’est le calme qui donne du poids à une parole. Quand un message vous agace, écrivez votre réponse dans vos notes, pas dans la conversation. Relisez-la le lendemain : dans neuf cas sur dix, vous en enverrez une version plus courte et plus ferme. La maîtrise de soi n’est pas de la faiblesse : c’est choisir le moment où l’on frappe juste.',
      en: 'A message written in anger stays. Tomorrow you will hold the same opinion, but expressed calmly, and calm is what gives words their weight. When a message annoys you, write your answer in your notes, not in the chat. Reread it the next day: nine times out of ten you will send a shorter, firmer version. Self-control is not weakness: it is choosing the moment to strike true.',
    },
    challenge: {
      fr: 'Aujourd’hui, si quelque chose vous agace, écrivez votre réponse dans vos notes et attendez demain pour l’envoyer.',
      en: 'Today, if something annoys you, write your reply in your notes and wait until tomorrow to send it.',
    },
    quiz: [
      {
        question: { fr: 'Où écrire une réponse sous le coup de la colère ?', en: 'Where should you write an angry reply?' },
        options: { fr: ['Dans la conversation', 'Dans vos notes', 'Nulle part'], en: ['In the chat', 'In your notes', 'Nowhere'] },
        answerIndex: 1,
      },
      {
        question: { fr: 'Ce qui donne du poids à une parole ?', en: 'What gives words their weight?' },
        options: { fr: ['Le volume', 'Le calme', 'La rapidité'], en: ['Volume', 'Calm', 'Speed'] },
        answerIndex: 1,
      },
      {
        question: { fr: 'Combien de temps attendre ?', en: 'How long should you wait?' },
        options: { fr: ['1 heure', '24 heures', 'Une semaine'], en: ['1 hour', '24 hours', 'A week'] },
        answerIndex: 1,
      },
    ],
  },
  {
    id: 'family-sunday-ritual',
    pillar: 'family',
    format: 'article',
    niches: ['young_dad'],
    title: { fr: 'Un rituel du dimanche avec son enfant', en: 'A Sunday ritual with your child' },
    rule: {
      fr: 'Un enfant ne retient pas ce que vous dites, il retient ce que vous faites avec lui, encore et encore.',
      en: 'A child doesn’t remember what you say, but what you do with them, again and again.',
    },
    body: {
      fr: 'Un rituel, c’est un moment court, toujours le même, que l’enfant attend : le petit-déjeuner préparé ensemble, une balade au même parc, une histoire racontée sans téléphone. Peu importe l’activité, ce qui compte c’est la régularité et votre attention entière. Même avec un nourrisson : le bain du dimanche donné par le père devient un repère pour lui, et un temps de repos pour sa mère. Commencez petit, 20 minutes suffisent, mais tenez-le chaque semaine.',
      en: 'A ritual is a short moment, always the same, that the child looks forward to: breakfast made together, a walk to the same park, a story told without a phone. The activity matters less than regularity and your full attention. Even with a baby: the Sunday bath given by dad becomes a landmark for them, and a moment of rest for their mother. Start small, 20 minutes is enough, but keep it every week.',
    },
    challenge: {
      fr: 'Choisissez votre rituel et notez-le dans votre agenda pour ce dimanche, téléphone éteint.',
      en: 'Pick your ritual and put it in your calendar for this Sunday, phone off.',
    },
    quiz: [
      {
        question: { fr: 'Ce qui compte le plus dans un rituel ?', en: 'What matters most in a ritual?' },
        options: { fr: ['L’activité choisie', 'La régularité et l’attention', 'Sa durée'], en: ['The activity', 'Regularity and attention', 'Its length'] },
        answerIndex: 1,
      },
      {
        question: { fr: 'Combien de temps suffit pour commencer ?', en: 'How long is enough to start?' },
        options: { fr: ['20 minutes', '2 heures', 'Une journée entière'], en: ['20 minutes', '2 hours', 'A whole day'] },
        answerIndex: 0,
      },
      {
        question: { fr: 'Pendant le rituel, le téléphone…', en: 'During the ritual, your phone…' },
        options: { fr: ['Reste à portée de main', 'Est éteint', 'Sert à filmer tout le temps'], en: ['Stays in reach', 'Is off', 'Films the whole time'] },
        answerIndex: 1,
      },
    ],
  },
  {
    id: 'success-handshake',
    pillar: 'success',
    format: 'article',
    niches: ['general', 'in_laws'],
    title: { fr: 'La poignée de main qui ouvre une négociation', en: 'The handshake that opens a negotiation' },
    rule: {
      fr: 'Main ferme, regard franc, deux secondes : on se présente avant de présenter son sujet.',
      en: 'Firm hand, steady eyes, two seconds: introduce yourself before your topic.',
    },
    body: {
      fr: 'La première impression se joue avant le premier mot. Levez-vous pour saluer, tendez la main paume légèrement ouverte, serrez fermement sans écraser, regardez la personne dans les yeux et dites son prénom. Deux secondes suffisent. Une main molle dit « je doute », une main qui broie dit « j’ai peur de ne pas exister ». Entraînez-vous avec un proche : la poignée de main est un geste qui s’apprend comme un autre.',
      en: 'The first impression is made before the first word. Stand up to greet, offer your hand with the palm slightly open, grip firmly without crushing, look the person in the eye and say their name. Two seconds are enough. A limp hand says “I doubt”, a crushing one says “I’m afraid I don’t matter”. Practise with someone close: a handshake can be learned like anything else.',
    },
    challenge: {
      fr: 'Aujourd’hui, saluez chaque personne que vous rencontrez en vous levant, en la regardant et en disant son prénom.',
      en: 'Today, greet everyone you meet by standing up, looking at them and saying their name.',
    },
    quiz: [
      {
        question: { fr: 'Combien de temps dure une bonne poignée de main ?', en: 'How long does a good handshake last?' },
        options: { fr: ['Deux secondes', 'Dix secondes', 'Le moins possible'], en: ['Two seconds', 'Ten seconds', 'As short as possible'] },
        answerIndex: 0,
      },
      {
        question: { fr: 'Pour saluer, on…', en: 'To greet someone, you…' },
        options: { fr: ['Reste assis', 'Se lève', 'Fait un signe de tête'], en: ['Stay seated', 'Stand up', 'Nod'] },
        answerIndex: 1,
      },
      {
        question: { fr: 'Une main qui broie montre…', en: 'A crushing grip shows…' },
        options: { fr: ['De l’assurance', 'Un manque d’assurance', 'De la politesse'], en: ['Confidence', 'Insecurity', 'Politeness'] },
        answerIndex: 1,
      },
    ],
  },
  {
    id: 'body-posture',
    pillar: 'body',
    format: 'video',
    niches: ['seduction', 'general'],
    title: { fr: 'Se tenir droit : 3 exercices de 5 minutes', en: 'Stand tall: 3 five-minute exercises' },
    rule: {
      fr: 'Une posture droite se travaille comme un muscle : un peu, chaque jour.',
      en: 'Good posture is trained like a muscle: a little, every day.',
    },
    body: {
      fr: 'Le dos rond vient souvent des écrans. Trois exercices, cinq minutes, chaque matin. 1. Le mur : talons, fesses, omoplates et arrière du crâne contre un mur, une minute. 2. Le menton rentré : sans baisser la tête, reculez le menton comme pour faire un double menton, dix fois. 3. Les omoplates serrées : bras le long du corps, serrez les omoplates trois secondes, quinze fois. Une posture droite change la façon dont on vous regarde, et dont vous vous sentez.',
      en: 'A rounded back often comes from screens. Three exercises, five minutes, every morning. 1. The wall: heels, glutes, shoulder blades and the back of your head against a wall, one minute. 2. Chin tucks: without lowering your head, pull your chin back as if making a double chin, ten times. 3. Shoulder blade squeeze: arms by your sides, squeeze your shoulder blades for three seconds, fifteen times. Standing tall changes how people see you, and how you feel.',
    },
    challenge: {
      fr: 'Faites les trois exercices maintenant, puis remettez-les demain matin au réveil.',
      en: 'Do the three exercises now, then again tomorrow morning when you wake up.',
    },
    quiz: [
      {
        question: { fr: 'Combien de temps contre le mur ?', en: 'How long against the wall?' },
        options: { fr: ['10 secondes', '1 minute', '10 minutes'], en: ['10 seconds', '1 minute', '10 minutes'] },
        answerIndex: 1,
      },
      {
        question: { fr: 'D’où vient souvent le dos rond ?', en: 'Where does a rounded back often come from?' },
        options: { fr: ['Des écrans', 'Du sport', 'Du sommeil'], en: ['Screens', 'Sport', 'Sleep'] },
        answerIndex: 0,
      },
      {
        question: { fr: 'Quand faire ces exercices ?', en: 'When should you do them?' },
        options: { fr: ['Une fois par mois', 'Chaque matin', 'Seulement en cas de douleur'], en: ['Once a month', 'Every morning', 'Only when it hurts'] },
        answerIndex: 1,
      },
    ],
  },
  {
    id: 'manners-thank-you-note',
    pillar: 'manners',
    format: 'article',
    niches: ['seduction', 'general'],
    title: { fr: 'Écrire un mot de remerciement', en: 'Writing a thank-you note' },
    rule: {
      fr: 'Un merci écrit vaut dix mercis dits : il prend du temps, et cela se voit.',
      en: 'One written thank-you is worth ten spoken ones: it takes time, and it shows.',
    },
    body: {
      fr: 'Trois phrases suffisent. Ce que vous remerciez précisément (« le dîner de samedi »), ce que cela vous a apporté (« j’ai adoré découvrir votre recette de tarte »), et une ouverture (« au plaisir de vous recevoir à notre tour »). À la main, c’est encore mieux, mais un message soigné fonctionne aussi. Le secret : l’envoyer dans les 48 heures.',
      en: 'Three sentences are enough. What exactly you are thanking them for (“Saturday’s dinner”), what it meant to you (“I loved discovering your tart recipe”), and an opening (“we’d love to have you over next time”). Handwritten is even better, but a careful message works too. The secret: send it within 48 hours.',
    },
    challenge: {
      fr: 'Écrivez aujourd’hui un mot de remerciement de trois phrases à quelqu’un qui vous a aidé récemment.',
      en: 'Today, write a three-sentence thank-you note to someone who recently helped you.',
    },
    quiz: [
      {
        question: { fr: 'Combien de phrases suffisent ?', en: 'How many sentences are enough?' },
        options: { fr: ['Une', 'Trois', 'Une page entière'], en: ['One', 'Three', 'A full page'] },
        answerIndex: 1,
      },
      {
        question: { fr: 'Dans quel délai l’envoyer ?', en: 'How soon should you send it?' },
        options: { fr: ['48 heures', 'Un mois', 'Peu importe'], en: ['48 hours', 'A month', 'It doesn’t matter'] },
        answerIndex: 0,
      },
      {
        question: { fr: 'Un bon remerciement est…', en: 'A good thank-you is…' },
        options: { fr: ['Général', 'Précis', 'Très long'], en: ['General', 'Specific', 'Very long'] },
        answerIndex: 1,
      },
    ],
  },
];
