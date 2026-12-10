# Gentleman Code (nom provisoire)

Application mobile (iOS, Android, web) qui fait progresser chaque jour vers trois rôles :
l'Homme, le Père, le Gentleman. Une règle par jour, un quiz, un défi, des points d'honneur
et des rangs. Stack : **React Native + Expo SDK 58 (Expo Router)**, **Supabase**, **i18next** (FR/EN).

## Démarrer

```bash
npm install
npx expo start          # puis « w » pour le web, ou scanner le QR code avec Expo Go
```

Sans configuration, l'app tourne en **mode démo** : contenus intégrés, progression enregistrée
sur l'appareil. Pour brancher Supabase, copier `.env.example` en `.env.local` et le remplir.

## Ce que contient le MVP

| Fonction | Où |
|---|---|
| Accueil : langue, niche d'entrée (séduction, belle-famille, jeune papa), 5 questions qui fixent le niveau de départ par pilier, prénom, heure du rappel | `src/screens/onboarding.tsx` |
| Boucle quotidienne : contenu du jour, règle, lecture (+10), quiz de 3 questions (+15), défi (+25), preuve écrite (+25) | `src/screens/today.tsx` |
| Bilan de la semaine le dimanche (points, défis, pilier le plus faible) | `src/screens/today.tsx` |
| Rangs (Apprenti → Mentor), séries avec joker hebdomadaire, bonus de 7 jours (+100), radar des 6 piliers, 20 badges | `src/domain/`, `src/screens/progress.tsx` |
| Carte de rang au format story, partage (+20 par semaine) | `src/screens/rank-card.tsx` |
| Parrainage par code (+200 au parrain quand le filleul atteint 500 points) | `src/screens/profile.tsx`, trigger SQL |
| Abonnement « Cercle » : prix lu côté serveur (2,99 € par défaut) | `src/screens/paywall.tsx`, table `app_config` |
| Rappel quotidien à l'heure choisie (mobile) | `src/lib/notifications.ts` |
| FR/EN partout, langue du téléphone par défaut, modifiable dans le profil | `src/i18n/` |

**Renommer l'app** : `src/constants/brand.ts` et `name` dans `app.json`.

## Supabase

1. Créer un projet Supabase, activer **Anonymous sign-ins** (Authentication > Providers) :
   l'utilisateur commence sans formulaire, puis peut ajouter son e-mail depuis le profil.
2. Appliquer le schéma : `supabase/migrations/20261210120000_init.sql`, puis les contenus : `supabase/seed.sql`
   (`supabase db push` avec la CLI, ou coller dans le SQL Editor).
3. Mettre l'URL et la clé publishable dans `.env.local`.

Ce que garantit le serveur (testé) : chacun ne voit que ses données (RLS), les points sont
recalculés par le serveur quel que soit ce que l'app envoie, une action par jour, preuve après
défi, partage une fois par semaine, bonus de série vérifié, pas de rattrapage de dates anciennes,
parrainage versé une seule fois et uniquement par le serveur.

**Programmer les contenus et changer le prix** (espace d'administration du MVP) : depuis le
Table Editor de Supabase, tables `contents` (colonne `publish_on` pour programmer une date) et
`app_config` (colonne `subscription_price`). Aucun déploiement n'est nécessaire.

Après modification de `src/content/seed.ts` : `npm run seed:sql` régénère `supabase/seed.sql`.

## Tests

```bash
npm test            # Jest (logique, écrans, traductions, contenus) + tests SQL
npm run test:sql    # schéma Supabase sur un vrai Postgres en mémoire (PGlite)
npm run test:web    # export web + parcours complet dans Chrome, captures dans screenshots/
npm run typecheck && npx expo lint
```

## Pour aider les agents IA

Les skills officiels sont installés dans `.agents/skills` (liés dans `.claude/skills`) :
Expo (`expo/skills`), Supabase (`supabase/agent-skills`) et `frontend-design` (`anthropics/skills`).
Mettre à jour : `npx skills update`.

## Pas encore dans le MVP

- Paiement réel (App Store / Google Play, via RevenueCat par exemple). Le prix facturé se règle
  aussi dans App Store Connect / Play Console, et peut y changer sans nouvelle version.
- Connexion Apple / Google (l'e-mail et la connexion anonyme sont prêts).
- Preuves en photo, vidéos en voix off hébergées (Supabase Storage), cercles et classements, coach IA.
- Build des stores avec EAS (`npx eas-cli build`).
