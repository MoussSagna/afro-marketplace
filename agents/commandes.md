# Commandes et environnement

## Commandes

| Commande                                   | Effet                                                        |
| ------------------------------------------ | ------------------------------------------------------------ |
| `pnpm install`                             | Installe tout (Node ≥ 22.13, pnpm 10 via `corepack enable`)  |
| `pnpm dev`                                 | Site web sur http://localhost:5173, avec les mocks           |
| `pnpm check`                               | Lint + types + tests Vitest de tous les paquets              |
| `pnpm turbo run lint typecheck test build` | Ce que lance la CI (avec `pnpm format:check`)                |
| `pnpm test:e2e`                            | Playwright (build + Chromium), projets `desktop` et `mobile` |
| `pnpm format` / `pnpm format:check`        | Prettier                                                     |
| `pnpm knip`                                | Code mort : fichiers, exports, dépendances inutilisés (CI)   |
| `pnpm --filter @afro/common test`          | Tests d'un seul paquet                                       |
| `pnpm --filter @afro/web test:watch`       | Tests en continu                                             |
| `pnpm --filter @afro/mobile start`         | App mobile : affiche un QR code à scanner avec Expo Go       |
| `pnpm --filter @afro/mobile test`          | Tests de l'app mobile (jest-expo)                            |

| `pnpm changeset` | Décrit un changement de la PR (correctif, nouveauté, cassant) pour la prochaine version |
| `pnpm release:version` | Calcule la nouvelle version, écrit les `CHANGELOG.md` et recopie la version dans `app.json` |
| `pnpm versions:check` / `pnpm test:scripts` | Vérifie que les versions sont alignées / teste les scripts de version (dans la CI) |

| `pnpm db:start` / `pnpm db:stop` | Démarre / arrête Supabase **local** (Docker requis), voir plus bas |
| `pnpm db:reset` | Recrée la base locale : migrations puis `supabase/seed.sql` |
| `pnpm db:test` | Tests SQL (pgTAP) de `supabase/tests/` |
| `pnpm test:supabase` | Tests du client Supabase (`*.supabase.test.ts`) contre la base locale |

Avant de pousser : `pnpm format && pnpm knip && pnpm turbo run lint typecheck test build`, puis `pnpm test:e2e` si un écran a changé.

## Back-end Supabase en local (depuis S1, 02/12/2026)

Stratégie : [`conception/5-back-end-supabase.md`](conception/5-back-end-supabase.md). Le Supabase CLI est une
dépendance du dépôt (`pnpm exec supabase …`), rien à installer à part **Docker** (Docker Desktop sur Mac).

1. `pnpm db:start` : télécharge les images la première fois (quelques minutes), applique
   `supabase/migrations/` puis `supabase/seed.sql`. Studio et Edge Functions sont désactivés pour aller vite
   (retire-les de `-x` dans `package.json` si tu veux Studio sur http://127.0.0.1:54323).
2. `pnpm exec supabase status` : l'adresse (`API_URL`) et la clé publique (`PUBLISHABLE_KEY`) locales.
3. Site sur Supabase local : dans `apps/web/.env.development.local` (non versionné), `VITE_USE_MOCKS=false`,
   `VITE_SUPABASE_URL` et `VITE_SUPABASE_PUBLISHABLE_KEY` (modèle : `apps/web/.env.example`). Jusqu'à S2, toutes
   les opérations répondent « pas encore branché » : c'est normal.
4. Une migration = un fichier `supabase/migrations/<horodatage>_<nom>.sql` (`pnpm exec supabase migration new <nom>`),
   jamais modifié une fois fusionné : on en ajoute un nouveau. `pnpm db:reset` rejoue tout.
5. **Droits des rôles de l'API** : la migration `20261202200000_droits_api.sql` ouvre les nouvelles tables, séquences et
   fonctions à `anon`, `authenticated` et `service_role` ; chaque migration retire ensuite ce qui est en trop
   (`revoke`) et la RLS filtre les lignes. `auto_expose_new_tables` est à `false` dans `config.jsonc`, comme sur
   staging : une base où cette migration manquerait répond « permission denied for table … » (vu le 03/12/2026).
6. Les emails (codes à 6 chiffres) ne partent pas : ils arrivent dans la boîte locale **Mailpit**,
   http://127.0.0.1:54324. Comptes de démo : mêmes emails et mot de passe que les mocks (`Wenzee2026`).
   Juste après `pnpm db:start`, les emails peuvent arriver **sans code** pendant une dizaine de secondes (modèle
   par défaut, le temps que Kong démarre) : `pnpm test:supabase` attend tout seul (`vitest.supabase.setup.ts`).
7. Le seed SQL est **généré** : on modifie le seed TypeScript des mocks, puis `pnpm db:seed-sql`.

8. **Edge Function des e-mails** (`envoyer-emails`, 19/12/2026) : `pnpm db:start` ne la lance pas. Pour l'essayer :
   un fichier de secrets hors du dépôt (ex. `/tmp/fn.env` avec `ENVOI_EMAILS_SECRET=secret-local`,
   `SITE_URL=http://localhost:5173`, `EMAILS_EXPEDITEUR=…`, et `BREVO_API_KEY=…` seulement pour un vrai envoi), puis
   `pnpm exec supabase functions serve --env-file /tmp/fn.env` et
   `curl -X POST http://127.0.0.1:54321/functions/v1/envoyer-emails -H "Authorization: Bearer secret-local"`.
   Sans clé Brevo, elle répond `{"mode":"simulation"}` et ne touche à rien. Les comptes de démo (`@example.com`)
   ne reçoivent jamais d'e-mail.

Pièges : dans le conteneur cloud des agents, Docker n'est pas démarré : `sudo dockerd &` d'abord. Le CLI essaie
d'envoyer des statistiques (refusées par le proxy, sans effet). L'Edge Function ne peut pas joindre Brevo depuis ce
conteneur (`api.brevo.com` hors de la liste du proxy) : un envoi y finit en « à réessayer », c'est normal ; et un
import `npm:` y échoue (certificat du proxy), d'où une fonction sans dépendance.

## Mettre `dev` sur Supabase staging (S11, 03/12/2026)

Le site `dev` (Vercel) lit la base **wenzee-staging** ; `main` (production) reste sur les mocks. Les réglages se
font une seule fois, par Mouss, dans les interfaces de GitHub, Supabase et Vercel. **Jamais** le mot de passe de la
base ni la clé secrète dans le dépôt ou dans un message.

**État au 11/12/2026** : les étapes 1 et 2 sont faites (le workflow « Base staging » tourne à chaque fusion qui ajoute
une migration, et la base a été remplie le 03/12). Restent les étapes 3 et 4, puis l'essai décrit plus bas.

1. **GitHub** (dépôt → Settings → Secrets and variables → Actions) :
   - onglet _Variables_ : `SUPABASE_STAGING_REF` = l'identifiant du projet (dans son adresse `https://<ref>.supabase.co`) ;
     `SUPABASE_STAGING_POOLER_HOST` = l'hôte du _Session pooler_ (Supabase → bouton **Connect** → _Session pooler_, par
     ex. `aws-0-eu-west-3.pooler.supabase.com`). Le plan gratuit n'ouvre l'adresse directe de la base qu'en IPv6, et
     les machines de GitHub n'ont que l'IPv4 : le workflow passe donc par le pooler (erreur
     « IPv6 is not supported » sinon, constatée le 03/12/2026) ;
   - onglet _Secrets_ : `SUPABASE_ACCESS_TOKEN` (supabase.com → Account → Access Tokens → Generate) et
     `SUPABASE_STAGING_DB_PASSWORD` (le mot de passe de la base, choisi à la création du projet).
2. **Remplir la base** : GitHub → Actions → « Base staging » → _Run workflow_, case « données de démo » cochée,
   **une seule fois** (base vide). Ensuite, chaque fusion dans `dev` qui ajoute une migration l'applique toute seule.
3. **Supabase** (projet wenzee-staging) :
   - Authentication → Sign In / Providers → Email : longueur du code (OTP) = **6**. « Confirm email » est
     **décoché** pendant la phase de dev (choix de Mouss, 11/12/2026) : l'inscription ouvre la session tout de suite,
     sans email. À recocher avant la bêta, une fois Brevo branché ;
   - Authentication → Emails → Templates : recopier le sujet et le contenu de `supabase/templates/confirmation.html`
     (« Confirm sign up », sujet « Ton code Wenzee ») et `recovery.html` (« Reset password », sujet « Réinitialise
     ton mot de passe Wenzee »). Ces modèles sont aux couleurs de Wenzee (tableaux et styles en ligne, lus par tous les
     clients mail) ; le logo est une image PNG (`supabase/templates/images/wenzee-logo.png`) lue sur GitHub via
     `raw.githubusercontent.com` (branche `dev`, dépôt public). **Prérequis** : depuis le 03/06/2026, un projet
     Supabase gratuit créé après cette date ne peut plus modifier ses modèles avec l'envoi par défaut (constaté par
     Mouss le 11/12/2026 sur `wenzee-staging`). Il faut d'abord brancher **Brevo** (choix de Mouss, 11/12/2026) :
     compte Brevo, expéditeur vérifié (Senders), clé **SMTP** (Settings → SMTP & API, pas la clé API), puis
     Authentication → Emails → SMTP Settings → « Enable custom SMTP » : hôte `smtp-relay.brevo.com`, port `587`,
     identifiant = l'email du compte Brevo, mot de passe = la clé SMTP, nom d'expéditeur `Wenzee`. Sans cela, le modèle par défaut envoie un **lien** et pas le code à
     6 chiffres que le site attend : l'inscription ne peut pas aller au bout ;
   - Authentication → URL Configuration : _Site URL_ = l'adresse du site `dev` sur Vercel
     (`https://afromarket-git-dev-fatou3.vercel.app`) et, dans _Redirect URLs_, la même adresse suivie de `/**`.
4. **Vercel** (projet → Settings → Environment Variables), environnement _Preview_, branche **`dev`** seulement :
   `VITE_USE_MOCKS` = `false`, `VITE_SUPABASE_URL` = `https://<ref>.supabase.co`,
   `VITE_SUPABASE_PUBLISHABLE_KEY` = la clé **publique** (Project Settings → API Keys → _Publishable key_).
   Puis redéployer `dev` (Deployments → … → Redeploy).
5. **Essai** sur le site `dev` : le pied de page ne dit plus « données fictives » ; se connecter avec un compte de
   démo (mot de passe `Wenzee2026`) ; créer un compte avec une vraie adresse email : le code à 6 chiffres arrive par
   email (plus de rappel « 123456 »). Ce qu'on crée est visible depuis un autre navigateur ou l'app (même base).
   Le détail des essais : [`tests-manuels-back-end.md`](tests-manuels-back-end.md).

Les **tâches de nuit** (`pg_cron`, migration `taches_planifiees`) tournent dans la base : réservations passées
terminées, demandes sans réponse expirées, événements supprimés depuis 30 jours effacés. Limite du plan gratuit :
un projet sans activité pendant une semaine se met en pause (relance en un clic dans Supabase).

**L'app mobile sur staging** (S11b) : dans `apps/mobile/.env.local` (non versionné, modèle `.env.example`),
`EXPO_PUBLIC_USE_MOCKS=false`, `EXPO_PUBLIC_SUPABASE_URL` et `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (les mêmes
valeurs que Vercel), puis relancer `pnpm --filter @afro/mobile start -- --clear` (Expo lit ces variables au
démarrage). Sans ce fichier, l'app reste sur les données de démo du téléphone.

Tests de bout en bout contre Supabase local : `pnpm test:e2e:supabase` (Supabase local démarré ; le site est
construit en mode Supabase dans `apps/web/dist-supabase`).

## Brancher les e-mails de notification avec Brevo (19/12/2026)

Les e-mails « nouvelle demande », « devis reçu », « devis accepté » et « réservation confirmée » partent par l'Edge
Function `envoyer-emails`, que la base appelle **chaque minute** (tâche `wenzee-envoyer-emails`) quand un e-mail
attend. Tant que les réglages ci-dessous manquent, rien ne part et rien ne casse. Réglages à faire une fois par
projet (staging d'abord), par Mouss. **Jamais** la clé Brevo ni le mot de passe dans le dépôt ou dans un message.

1. **Brevo** → Senders, Domains & Dedicated IPs → _Senders_ → _Add a sender_ : nom `Wenzee`, l'adresse d'envoi
   (Gmail en attendant un nom de domaine : les premiers e-mails peuvent arriver dans les spams). Confirmer avec le
   code reçu. Compléter le profil Brevo s'il le demande pour activer l'envoi.
2. **Brevo** → SMTP & API → _API Keys_ → _Generate a new API key_ (`wenzee-staging`). Elle n'est montrée qu'une fois.
3. **Supabase** (wenzee-staging) → Edge Functions → _Secrets_ : `BREVO_API_KEY`, `EMAILS_EXPEDITEUR` (l'adresse de
   l'étape 1), `EMAILS_EXPEDITEUR_NOM` = `Wenzee`, `SITE_URL` = `https://afromarket-git-dev-fatou3.vercel.app`,
   `ENVOI_EMAILS_SECRET` = un long mot de passe inventé (gardé dans un gestionnaire de mots de passe).
4. **GitHub** : la fonction est mise en ligne par le workflow « Base staging » (travail « Edge Functions ») à chaque
   fusion dans `dev` qui touche `supabase/functions/`. Pour la mettre en ligne sans attendre : Actions → « Base
   staging » → _Run workflow_ (sans cocher les données de démo). Vérifier qu'elle apparaît dans Supabase → Edge
   Functions. Ce travail a besoin du secret GitHub `SUPABASE_ACCESS_TOKEN` : un jeton **personnel** qui commence
   par `sbp_` (Supabase → avatar → Account preferences → Access Tokens), pas une clé du projet. Le travail vérifie
   ce format et le dit clairement dans son étape « Vérifier le jeton Supabase ».
5. **Supabase** (wenzee-staging) → _SQL Editor_, une seule fois (remplacer `<ref>` et le mot de passe de l'étape 3) :

   ```sql
   select vault.create_secret('https://<ref>.supabase.co/functions/v1/envoyer-emails', 'envoi_emails_url');
   select vault.create_secret('<ENVOI_EMAILS_SECRET>', 'envoi_emails_secret');
   ```

   Pour changer une valeur plus tard : `select vault.update_secret(id, '<nouvelle valeur>') from vault.secrets
where name = 'envoi_emails_secret';`.

6. **Essayer** : les comptes de démo (`@example.com`) ne reçoivent **jamais** d'e-mail. Il faut deux comptes avec de
   vraies adresses (un client, un prestataire publié) : une demande envoyée → e-mail au prestataire en moins d'une
   minute. En cas de doute, Supabase → _Table Editor_ → `notifications` : `email_status` (`sent`, `pending`,
   `failed` avec la raison dans `email_error`) ; journaux de la fonction dans Edge Functions → `envoyer-emails` → _Logs_.

**E-mail du lundi** (checklist, 25/12/2026) : rien à ajouter non plus. Pour l'essayer sans attendre lundi, avec un vrai compte
client qui a une tâche à faire cette semaine, dans _SQL Editor_ (adapter la date au lundi qui vient, 7 h UTC en hiver, 6 h en
été) : `select public.queue_weekly_task_emails('2027-01-04 07:00Z');`. Attention : tous les clients concernés le reçoivent,
et pas une deuxième fois ce lundi-là. À ne faire que sur le site de test.

**Notifications push** (`envoyer-push`, 24/12/2026) : rien à ajouter, elles utilisent `ENVOI_EMAILS_SECRET` et les deux
valeurs du coffre-fort ci-dessus. En cas de doute, table `notifications` : `push_status` et `push_error`. Seulement si
« Enhanced push security » est activé dans le compte Expo : poser aussi le secret `EXPO_ACCESS_TOKEN`.

### Essayer les notifications push sur un iPhone, avec Expo Go (24/12/2026)

Selon la doc d'Expo, Expo Go reçoit encore les notifications push sur iPhone (plus sur Android). Pas encore essayé.

1. Le projet Expo est déjà relié (`projectId` dans `app.json`, 24/12/2026) : rien à créer.
2. `apps/mobile/.env.local` : `EXPO_PUBLIC_USE_MOCKS=false`, avec l'adresse et la clé **publique** de `wenzee-staging` (voir
   `.env.example`). En démo, les notifications sont éteintes.
3. `pnpm exec expo start --clear`, ouvrir l'app dans Expo Go, se connecter, puis Mon compte → Notifications → allumer
   « Notification » pour « Nouveaux messages », accepter la question de l'iPhone, « Enregistrer ».
4. Fermer l'app, puis envoyer un message à ce compte depuis le site de dev avec l'autre compte. La notification arrive en une
   minute environ. Le premier message d'une demande n'en envoie pas : c'est la demande elle-même qui prévient.

Production : les mêmes étapes sur `wenzee-prod` (avec `SITE_URL` = l'adresse de production) ; le workflow « Base
production » met la fonction en ligne à la fusion dans `main`.

## Mettre la production sur Supabase (18/12/2026)

La production (`main`) lit sa **propre** base, `wenzee-prod`, jamais celle de staging : aucune donnée de démo, aucun
compte de démo (le compte admin de démo a un mot de passe public). Le seul remplissage est
`supabase/reference.sql` (catégories et origines culturelles, généré par `pnpm db:seed-sql`, rejouable). Le
workflow **« Base production »** (`.github/workflows/production.yml`) applique les migrations puis ce fichier à
chaque fusion dans `main` qui touche `supabase/`. La CI vérifie ce cas sur une base locale (étape « Base de
production »). Les réglages se font une fois, par Mouss, **dans cet ordre**, et **avant** la fusion `dev` → `main` :

1. **Supabase** : créer un 2e projet `wenzee-prod` (même organisation, région Europe, mot de passe fort gardé dans un
   gestionnaire de mots de passe).
2. **GitHub** (Settings → Secrets and variables → Actions) : variables `SUPABASE_PROD_REF` (l'identifiant du projet)
   et `SUPABASE_PROD_POOLER_HOST` (bouton **Connect** → _Session pooler_) ; secret `SUPABASE_PROD_DB_PASSWORD`.
   `SUPABASE_ACCESS_TOKEN` est déjà posé (staging).
3. **Supabase** (wenzee-prod) → Authentication : _Site URL_ = l'adresse de production
   (`https://afromarket-delta.vercel.app` tant qu'il n'y a pas de domaine). Sign In / Providers → Email : **décocher « Confirm email »** (décision de Mouss du 18/12 : pas de code de
   vérification pour l'instant ; sans SMTP perso, Supabase n'envoie pas le code à 6 chiffres). À recocher avec Brevo.
4. **Vercel** (Settings → Environment Variables), environnement **Production** seulement : `VITE_USE_MOCKS` = `false`,
   `VITE_SUPABASE_URL` = `https://<ref de wenzee-prod>.supabase.co`, `VITE_SUPABASE_PUBLISHABLE_KEY` = sa clé
   **publique**. Les variables de _Preview_ (dev → staging) ne bougent pas.
5. **Fusionner `dev` → `main`** (merge commit) : le workflow « Base production » remplit la base, Vercel reconstruit
   la production sur Supabase. Vérifier dans GitHub → Actions que « Base production » est vert.
6. **Devenir admin** : s'inscrire sur le site de production, puis dans Supabase (wenzee-prod) → _SQL Editor_ :
   `update public.profiles set is_admin = true where id = (select id from auth.users where email = 'ton@email');`
   (remplacer l'adresse). Se déconnecter puis se reconnecter : le back-office apparaît.

Sur la vraie base, le plan du site (`/sitemap.xml`) n'est plus un fichier du build : la fonction Vercel
`api/seo.ts` le tire de la base (pages fixes, catégories, fiches publiées ; SEO-4), sans prestataire de démo. Revenir aux mocks : supprimer les trois
variables Vercel de Production et redéployer (`.env.production` garde `VITE_USE_MOCKS=true`).

## Suivi des erreurs du site avec Sentry (24/12/2026)

Le code est prêt et **éteint** tant que la variable ci-dessous n'existe pas. Compte et projet créés le 24/12/2026, et une
erreur d'essai envoyée par le site construit en mode production est bien arrivée. Il reste les étapes 4 et 5, par Mouss :

1. **sentry.io** : créer un compte et une organisation. **Data Storage Location : European Union (Francfort)**. Ce choix ne
   se change plus ensuite, et la politique de confidentialité annonce l'Allemagne.
2. Créer un projet de type **React**, nommé `wenzee-web`. **Fait le 24/12/2026** : organisation `mouss-rg`, en Europe, erreurs seulement.
3. Copier le **DSN** (Project Settings → Client Keys). Il contient `.de.sentry.io`. C'est une adresse publique, pas un secret.
4. **Vercel** → Settings → Environment Variables : `VITE_SENTRY_DSN` = le DSN, environnement **Production** seulement, puis
   **Redeploy** de la production.
5. **Essai** : sur le site de production, ouvrir la console du navigateur et lancer
   `setTimeout(() => { throw new Error('Essai du suivi des erreurs') })`. L'erreur arrive dans Sentry → Issues en moins
   d'une minute (désactiver le bloqueur de publicité, qui peut bloquer Sentry).

Pour l'éteindre : supprimer la variable et redéployer.

**Rapports lisibles (« source maps »).** Le site en ligne est compressé : sans aide, Sentry montre des noms d'une lettre. Avec
un jeton, `vite.config.ts` envoie à Sentry la correspondance avec le code d'origine à chaque build, puis la retire de `dist`.
Sans jeton, le build est inchangé ; si l'envoi échoue, il prévient et continue.

1. Sentry → Settings → Developer Settings → **Organization Tokens** → _Create New Token_, nom `vercel-wenzee-web`. Il commence par
   `sntrys_` et ne s'affiche qu'une fois. C'est un **secret** : jamais dans un message ni dans le dépôt.
2. Vercel → Settings → Environment Variables : `SENTRY_AUTH_TOKEN`, environnement **Production** seulement, option _Sensitive_.
   **Sans** préfixe `VITE_`, sinon il serait visible dans le site.
3. À la mise en production suivante, le journal du build affiche « Successfully uploaded source maps to Sentry ».

## Suivi des erreurs de l'app avec Sentry (26/12/2026)

Le code est prêt et **éteint** tant que la variable n'existe pas. Rien d'urgent : à faire avant de publier l'app.

1. Sentry → **Create Project** → **React Native**, nom `wenzee-mobile`, dans l'organisation `mouss-rg`. Copier son **DSN** (adresse publique).
2. **Essai avec Expo Go** : dans `apps/mobile/.env.local`, avec `EXPO_PUBLIC_USE_MOCKS=false`, ajouter `EXPO_PUBLIC_SENTRY_DSN=<le DSN>`,
   puis relancer `pnpm --filter @afro/mobile start --clear`. Les erreurs arrivent dans Sentry avec l'environnement `development`.
3. **Vraie app** (EAS) : poser `EXPO_PUBLIC_SENTRY_DSN` dans les variables EAS, environnement `production`.
4. **Rapports lisibles** : créer un jeton Sentry (comme pour le site) et le poser dans EAS, `production`, nom `SENTRY_AUTH_TOKEN`,
   visibilité _Sensitive_. Puis retirer `SENTRY_DISABLE_AUTO_UPLOAD` de `apps/mobile/eas.json` : sans jeton, l'envoi ferait échouer le build.

## Connexion avec Google (S12, 03/12/2026)

À faire une fois par Mouss, après « Mettre `dev` sur Supabase staging ». **Jamais** le secret Google dans le dépôt
ni dans un message : il ne va que dans Supabase.

1. **Google Cloud Console** (console.cloud.google.com) : créer un projet « Wenzee », puis _APIs & Services_ →
   _OAuth consent screen_ : type **External**, nom « Wenzee », email de contact.
2. _Credentials_ → _Create credentials_ → _OAuth client ID_ → type **Web application** :
   - _Authorized JavaScript origins_ : l'adresse du site `dev` (Vercel) ;
   - _Authorized redirect URIs_ : `https://<ref>.supabase.co/auth/v1/callback` (Supabase → Authentication →
     Sign In / Providers → Google l'affiche).
     Google donne un **Client ID** et un **Client secret**.
3. **Supabase** (wenzee-staging) → Authentication → Sign In / Providers → **Google** : activer, coller le Client ID et
   le Client secret, enregistrer.
4. **Supabase** → Authentication → URL Configuration → _Redirect URLs_ : ajouter
   `https://<adresse du site dev>/connexion/google`, `wenzee://**` et `exp://**` (l'app dans Expo Go).
5. Essai : sur le site `dev`, « Continuer avec Google » → choisir son compte → retour connecté. Le profil prend le
   prénom, le nom et la photo du compte Google.

Tant que l'écran de consentement est « en test » chez Google, seuls les comptes ajoutés comme _Test users_ peuvent
se connecter : ajoute ton adresse Gmail (et celles des testeurs).

## Installer l'app sur un téléphone Android, sans Expo Go (EAS, 24/12/2026)

EAS est le service d'Expo qui fabrique la vraie app, dans le cloud. Profil `preview` de `apps/mobile/eas.json` : un fichier APK
avec les **données de démo**, à installer directement, sans Play Store. Il faut un compte Expo (gratuit) ; pas de compte Google.

Sur ton ordinateur, `dev` à jour et `pnpm install` fait. EAS se lance **depuis `apps/mobile`**, pas depuis la racine :

1. `cd apps/mobile`
2. `pnpm dlx eas-cli@latest login` : ton compte Expo.
3. Le projet « wenzee » est déjà relié à ton compte (`projectId` et `owner` dans `app.json`) : pas besoin de `init`.
4. `pnpm dlx eas-cli@latest build --platform android --profile preview`. Si on te demande de créer un « Android Keystore »,
   réponds oui et laisse Expo le garder : c'est la signature de l'app, la même servira pour le Play Store.
5. À la fin, ouvre le lien (ou le QR code) sur le téléphone Android et installe l'APK. Android demande d'autoriser
   l'installation depuis le navigateur : c'est normal hors du Play Store.

- Les étapes 2 et 3 ne se font qu'une fois. Refaire l'étape 4 pour chaque nouvelle version à essayer.
- **iPhone** : installer l'app hors d'Expo Go demande un compte Apple Developer (99 $ par an, question n° 12). Expo Go marche
  sans.
- Le profil `production` est réglé sur Supabase, jamais sur les données de démo. Avant de s'en servir, il faudra poser
  `EXPO_PUBLIC_SUPABASE_URL` et `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (la clé publique) dans l'environnement `production` d'Expo.

## Versions et releases (Changesets, 06/12/2026)

Un seul numéro de version pour tout Wenzee (site, app, code partagé) : c'est le mode **fixed** de
[Changesets](https://changesets.dev) (`.changeset/config.json`). Il suit la règle `MAJEUR.MINEUR.CORRECTIF`
(semver) : `0.1.0` → `0.1.1` pour un correctif, → `0.2.0` pour une nouveauté, → `1.0.0` pour un changement
cassant (tant qu'on est en `0.x`, on garde les nouveautés en « minor »). Version de départ : **0.1.0**, celle déjà
dans `apps/mobile/app.json`.

**1. Dans chaque PR vers `dev`** qui change quelque chose de visible : `pnpm changeset`. Le terminal demande les
paquets concernés (espace pour cocher `@afro/web`, `@afro/mobile`…), le type (`patch` = correctif, `minor` =
nouveauté, `major` = cassant) et une phrase **en français, pour un lecteur non technique** (« Ajoute la page
Favoris »). Un fichier `.changeset/<nom-au-hasard>.md` est créé : il se commite avec la PR. Une PR sans effet visible
(docs, CI) n'en a pas besoin. Ce n'est pas vérifié par la CI pour l'instant (question n° 61).

**2. Avant une mise en production** (`dev` → `main`), une petite PR « version » vers `dev` :

```sh
git checkout -B chore/version origin/dev
pnpm release:version   # changeset version + recopie dans app.json + prettier
git add -A && git commit -m "chore: version 0.2.0"
```

`pnpm release:version` additionne les changesets (le plus gros type l'emporte), écrit le même numéro dans les
`package.json` de `apps/*` et `packages/*`, ajoute une section aux `CHANGELOG.md` de chaque paquet, efface les
fichiers `.changeset/*.md` consommés et recopie la version dans `apps/mobile/app.json` (`expo.version`, celle
qu'affichent les stores). Le **numéro de build** (`buildNumber` iOS, `versionCode` Android) reste géré par EAS
(`appVersionSource: remote`, `autoIncrement` dans `eas.json`) : on n'y touche pas.

**3. Fusion de `dev` dans `main`** (toujours en « Create a merge commit ») : le workflow
`.github/workflows/release.yml` lit la version, et si le tag n'existe pas encore, crée le tag `vX.Y.Z` et la
**release GitHub** « Wenzee vX.Y.Z » (onglet _Releases_ du dépôt). Les notes sont tirées des `CHANGELOG.md` par
`scripts/release-notes.mjs` : regroupées en « Changements majeurs », « Nouveautés », « Corrections et
améliorations », sans doublon. Une mise en production sans nouvelle version (étape 2 sautée) ne crée rien. Rien
n'est publié sur npm : les paquets sont privés. Première release : `v0.2.0` (mise en production du 11/12/2026,
PR « version » faite avant ; `v0.1.0` n'a jamais été taguée).

Garde-fous : la CI lance `pnpm versions:check` (tous les paquets et `app.json` à la même version) et
`pnpm test:scripts` (tests de `scripts/lib/versions.mjs` et des deux scripts, avec le lanceur de tests de Node).
Si `app.json` a été modifié à la main : `node scripts/sync-versions.mjs` le réaligne.

## Versions (choisies au lot 0)

React 19, React Router 8, Vite 8, Tailwind v4 (thème en CSS dans `packages/config/tailwind/theme.css`),
TypeScript 6.0 (**pas 7** : pas encore supporté par typescript-eslint), Zod 4, MSW 2, Vitest 5,
Playwright **épinglé en 1.63.0**.

Mobile (lot M1) : Expo SDK 58 (React Native 0.88, **React 19.3.0 imposé**, donc forcé pour tout le dépôt
dans `pnpm-workspace.yaml`), Expo Router 58, Jest 30 + jest-expo, Testing Library React Native 14.

## Après un `git pull`

Toujours relancer `pnpm install` : un lot peut ajouter une dépendance (ex. `zod` dans `apps/web` au lot 4,
`@axe-core/playwright` au lot 9). Si une erreur « Cannot find module » persiste (lien manquant dans
`node_modules`), `pnpm install --force` recrée tous les liens. Le dépôt est sain : une installation propre
(`pnpm install --frozen-lockfile`) crée bien `apps/web/node_modules/zod` (vérifié le 22/11/2026, QA de Mouss).

## Pièges connus (environnement cloud des agents)

- Le registre `ui.shadcn.com` est bloqué depuis le bac à sable : les composants shadcn/ui y sont écrits à la main
  (même code que le registre) dans `apps/web/src/components/ui/`. En local, `pnpm dlx shadcn@latest add …` marche.
- Chromium est préinstallé : ne pas lancer `playwright install` (la version 1.63.0 correspond au navigateur fourni).
  Passer `--trace off` aux lancements de Playwright.
- Audit d'accessibilité seul : `pnpm --filter @afro/web exec playwright test e2e/a11y.spec.ts --trace off`
  (axe-core attend la fin des fondus d'apparition avant de mesurer les contrastes).
- `vite build` génère aussi `dist/sitemap.xml` et `dist/robots.txt` ; `SITE_URL=https://… pnpm build` pour
  forcer l'adresse du site.
- Zod 4 : `.omit/.pick/.extend` sont interdits sur un schéma qui a des `.refine` → garder les entités sans refine.
- Mobile : `render`, `fireEvent.press` (Testing Library React Native 14) et `renderRouter` (Expo Router) sont
  **asynchrones** : toujours `await`. Sans `await fireEvent…`, l'état ne se met pas à jour dans le test.
- Mobile : `render` (Testing Library React Native 14) et `renderRouter` (Expo Router) sont **asynchrones** :
  toujours `await render(...)`, sinon « `render` function has not been called ».
- Modifier une dépendance : `pnpm patch <paquet>@<version> --edit-dir <dossier>`, éditer, puis
  `pnpm patch-commit <dossier>` (crée `patches/…` et l'entrée `patchedDependencies` de `pnpm-workspace.yaml`,
  **en effaçant les commentaires du fichier** : les remettre). Patch actuel : NativeWind / `ImageBackground`.
- Mobile : un paquet de `node_modules` écrit en ESM fait planter Jest (« Must use import to load ES Module ») ?
  Ajoute son nom à `transformIgnorePatterns` dans `apps/mobile/jest.config.js` (ex. `standard-navigation`,
  `until-async`). Les fichiers `.mjs` (dépendances de MSW) sont déjà tous compilés (`transform` + motif).
- Mobile : un test qui crée un `QueryClient` doit mettre `gcTime: Infinity`, sinon le minuteur de nettoyage
  garde Jest ouvert (« A worker process has failed to exit gracefully », ou blocage quand on lance un seul fichier).
- Mobile : MSW a besoin d'API web absentes de Hermes (`MessageEvent`, `BroadcastChannel`…) dès son import.
  `src/lib/polyfills` doit être importé **avant** `@afro/common/mocks` (c'est fait dans `lib/api/client.ts` et
  `app/_layout.tsx`). Pour vérifier après une mise à jour de MSW : supprimer ces globales dans Node, puis
  `require` MSW (voir `webEvents.test.ts`).
- Mobile : AsyncStorage est remplacé par son faux officiel (en mémoire) dans `jest.setup.ts`.
- Mobile : Reanimated 4 ne se charge pas dans Jest (moteur natif « worklets ») et ses faux officiels non plus :
  `jest.setup.ts` le remplace par `src/test/reanimatedMock.tsx`. Un écran qui utilise une autre fonction de
  Reanimated doit l'y ajouter. **Mais** `expo-router/testing-library` remplace à son tour Reanimated par un objet
  vide : un composant rendu avec `renderRouter` (ex. la barre d'onglets) ne doit pas utiliser Reanimated. La barre
  utilise donc `Animated` de React Native ; le splash (rendu hors routeur) garde Reanimated.
- Mobile : `renderRouter` (Expo Router) passe Jest en faux minuteurs et les laisse actifs : un appel au faux serveur
  fait ensuite hors de l'écran ne finit jamais. Remettre `jest.useRealTimers()` dans `afterEach`.
- Mobile : l'icône et l'écran de démarrage natif (`app.json`) ne se voient pas dans Expo Go, seulement dans un vrai
  build (lot M16). Le splash animé, lui, se voit dans Expo Go.
- Mobile : vérifier que Metro assemble bien l'app sans téléphone :
  `cd apps/mobile && CI=1 pnpm exec expo export --platform ios --output-dir /tmp/expo-out`.
- Mobile : pour tester sur ton téléphone, il faut être sur le même réseau Wi-Fi que l'ordinateur
  (sinon `pnpm --filter @afro/mobile start -- --tunnel`).
- Mobile : une `View` avec `accessibilityRole` n'est trouvée par `getByRole` (et lue par VoiceOver comme un seul
  élément) que si elle a aussi `accessible`.
- Mobile : NativeWind demande `react-native-css-interop` en dépendance directe de `apps/mobile` (pnpm isole les
  paquets) ; sinon Metro échoue sur « react-native-css-interop/jsx-runtime could not be found ».
- Mobile : `lucide-react-native` est lu en version CommonJS dans Jest (`moduleNameMapper` de `jest.config.js`).
- Mobile : Jest ne calcule pas les styles NativeWind (`toHaveStyle` ne voit rien) : tester les classes des variantes
  (`buttonVariants()`) et le comportement ; vérifier le rendu dans l'écran `/catalogue`.
