# Podium Live

Application web de gestion de concours avec **classement en temps réel**, pensée pour être projetée sur un écran géant (Nuit de l'Info).

## Fonctionnalités
- Authentification organisateur (Supabase Auth) et routes d'administration protégées
- Gestion des **équipes** (CRUD, couleur, recherche serveur, pagination, doublons refusés)
- Gestion des **épreuves** (CRUD, réorganisation, statuts à venir / en cours / terminée)
- **Saisie des scores** (0 à 100, entier) avec un seul score par équipe et par épreuve, **garanti par PostgreSQL** (`UNIQUE(team_id, event_id)`), correction avec confirmation
- **Classement** (vue SQL `leaderboard`) : total, moyenne, épreuves jouées, départage par nombre de 100, 99… puis ex æquo
- **/live** : affichage public plein écran (Full HD / 4K), podium animé, horloge, épreuve active, aucun bouton d'administration (touche `F` ou double-clic sur l'horloge = plein écran)
- **/statistics** : évolution des scores, totaux, meilleure performance et moyenne par épreuve (Recharts)
- Temps réel via Supabase Realtime (abonnements ciblés, regroupement des rafales, rattrapage à la reconnexion, nettoyage au démontage)
- Export CSV UTF-8, thème clair/sombre (admin), pagination et index pour 500 équipes

## Technologies
React 18 + TypeScript, Vite, Tailwind CSS, Supabase (PostgreSQL, Auth, Realtime), Recharts, React Hook Form + Zod, React Router, Sonner, Lucide, Framer Motion.

## Installation
```bash
npm install
cp .env.example .env     # puis renseigner les 2 variables
```

## Configuration de Supabase
1. Créez un projet sur https://supabase.com.
2. **SQL Editor** : exécutez `supabase/schema.sql` (tables, contraintes, index, vue `leaderboard`, RLS, Realtime).
3. (Optionnel) exécutez `supabase/seed.sql` pour les données de démonstration.
4. **Authentication > Users > Add user** : créez le compte organisateur (e-mail + mot de passe, cochez « Auto Confirm User »).
5. **Project Settings > API** : copiez l'URL du projet et la clé `anon` dans `.env` :
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
6. Authentication > Providers > Email : désactivez « Allow new users to sign up » pour que seuls les comptes que vous créez puissent écrire.

La clé `service_role` ne doit jamais être utilisée dans le frontend.

## Lancement local
```bash
npm run dev      # http://localhost:5173
npm run build    # vérification TypeScript + build de production dans dist/
```

## Déploiement (Vercel ou Netlify)
1. Poussez le dossier sur GitHub.
2. Importez le dépôt (Vercel / Netlify), framework Vite, commande `npm run build`, dossier `dist`.
3. Ajoutez les variables `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY`.
4. Ajoutez la règle de réécriture SPA : Netlify `/*  /index.html  200` (fichier `public/_redirects`, déjà fourni) ; Vercel : `vercel.json` fourni.

## Utilisation
| Page | Accès | Rôle |
|---|---|---|
| `/live` | public | écran géant |
| `/ranking` | public | classement + export CSV |
| `/login` | public | connexion organisateur |
| `/dashboard` | organisateur | synthèse |
| `/teams`, `/events`, `/scores`, `/statistics` | organisateur | administration |

Déroulé conseillé : créer les équipes, créer les épreuves, activer une épreuve, saisir les scores, projeter `/live`.

## Tests de validation
Les 11 scénarios du cahier des charges se déroulent depuis l'interface. Test 10 (non authentifié) : la politique RLS refuse tout `insert/update/delete` sans session (erreur 42501).
