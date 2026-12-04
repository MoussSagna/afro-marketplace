# Étape 5 : stratégie back-end Supabase

**Validée par Mouss le 02/12/2026** (« Oui, lance S0 puis S1 »). Version partagée et commentable :
document Claude « Wenzee : stratégie back-end Supabase ». Ce fichier est la référence dans le dépôt : s'il change,
mets-le à jour ici dans la même PR.

## En bref

- On garde tout ce qui marche déjà : les écrans, les hooks TanStack Query et l'interface `ApiClient` ne bougent pas.
  On écrit **une deuxième implémentation** de l'`ApiClient`, `createSupabaseApiClient`, à côté de celle qui parle
  aux mocks.
- Supabase fait le travail en **trois étages** : les tables protégées par des règles d'accès (lectures et petites
  modifications), des **fonctions SQL** pour les actions métier à plusieurs étapes (accepter un devis…), et des
  **Edge Functions** seulement pour parler au monde extérieur (emails, Stripe plus tard).
- Les mocks MSW **restent** : ils servent aux tests rapides et au site de démo. Une variable d'environnement choisit
  entre « mock » et « supabase ».
- Un même fichier de tests est lancé **sur les deux implémentations** : on est sûr que Supabase se comporte comme le
  mock déjà validé écran par écran.
- Le travail est découpé en **13 petites PR** (S0 à S12), une par domaine, toutes vers `dev`. Le site en production
  (`main`) reste sur les mocks jusqu'à la bêta.

Ce plan remplace le « lot 10 » de [`4-decoupage-mvp.md`](4-decoupage-mvp.md) ; le lot 11 (emails, bêta) suit.

## 1. Ce qui ne change pas

Aujourd'hui :

```
Écran → hook (queries/) → ApiClient → fetch /api/... → handler MSW → mockDb + règles
```

Demain :

```
Écran → hook (queries/) → ApiClient → supabase-js → Postgres (+ règles d'accès, fonctions SQL)
```

Les ~75 opérations de `ApiClient` (`packages/common/src/api/ApiClient.ts`) restent le contrat. Les types restent
déduits des schémas Zod, et chaque réponse de Supabase est validée par ces mêmes schémas avant d'arriver à l'écran.
Montants en centimes (entiers) et dates en UTC (`timestamptz`) : la base suit les mêmes conventions que le code.

## 2. Les trois étages de Supabase

Supabase, c'est une base **PostgreSQL** avec, autour : l'authentification, le stockage de fichiers, le temps réel,
et de petites fonctions serveur. On n'écrit pas de serveur à nous : le site et l'app parlent directement à la base,
et c'est la base qui décide ce qui est permis.

### Étage 1 : les tables et les règles d'accès (RLS)

Pour les lectures et les modifications simples (lire les catégories, modifier son profil, ajouter une formule), le
client lit et écrit **directement dans les tables**. La sécurité est assurée par la **Row Level Security** : des
règles écrites dans la base, du type « un prestataire ne voit que les demandes qui lui sont adressées ». Même si
quelqu'un bricole l'app, la base refuse.

### Étage 2 : les fonctions SQL (RPC)

Certaines actions touchent plusieurs tables d'un coup et doivent réussir **entièrement ou pas du tout**. Exemple, la
règle n° 5 « accepter un devis » : passer les autres versions en `superseded`, créer la réservation, bloquer la date,
poster un message système. On les écrit comme des fonctions Postgres, appelées par `supabase.rpc('accept_quote', …)`.
Elles vérifient les règles métier côté serveur.

Actions concernées : créer une demande de devis (règles 3 et 4), accepter un devis (5), annuler une réservation (9),
soumettre son profil (2), demander les devis d'un événement, modérer, supprimer son compte (RGPD), rechercher des
prestataires.

### Étage 3 : les Edge Functions et les tâches planifiées

Des petites fonctions TypeScript hébergées par Supabase, **seulement** quand il faut appeler un service extérieur :
emails (lot 11), Stripe Connect (plus tard). Les tâches automatiques (expirer les demandes sans réponse, passer une
réservation en `completed` après l'événement) tournent dans la base avec `pg_cron`.

### Pourquoi ce choix plutôt qu'une API maison

L'autre option serait de réécrire toute notre API en Edge Functions, en réutilisant le code de `rules/`. Plus de code
partagé, mais il faudrait maintenir un vrai serveur (déploiements, démarrages lents, sécurité à la main). La façon
« Supabase normale » ci-dessus demande surtout du SQL simple et suit la doc officielle.

**Le prix à payer** : les règles importantes existent en deux exemplaires. En TypeScript (`rules/`) pour que l'écran
réagisse tout de suite (« date indisponible »), en SQL pour que la base ait le dernier mot. Les tests de contrat
(section 6) empêchent les deux versions de diverger.

## 3. Où ira le code

```
supabase/                       À la racine du monorepo
  config.toml                   Réglages du Supabase local
  migrations/                   Tables, règles d'accès et fonctions : un fichier SQL daté par changement
  seed.sql                      Données de démo (générées depuis le seed actuel, voir plus bas)
  tests/                        Tests SQL des règles d'accès (pgTAP)
  functions/                    Edge Functions (vide jusqu'au lot 11)
packages/common/src/api/supabase/
  createSupabaseApiClient.ts    L'implémentation Supabase de l'ApiClient, découpée par domaine
  mappers.ts                    snake_case de la base ↔ camelCase de nos types
  database.types.ts             Types générés depuis la base (supabase gen types)
```

**Une seule source pour les données de démo** : un petit script transforme le `buildSeed()` actuel en `seed.sql`. Les
comptes de démo, les prestataires et les scénarios sont les mêmes sur le mock et sur Supabase.

## 4. Les environnements

| Où                                             | Base                                               | À quoi ça sert                           |
| ---------------------------------------------- | -------------------------------------------------- | ---------------------------------------- |
| Tests unitaires et fonctionnels (Vitest, Jest) | Mock MSW, comme aujourd'hui                        | Rapides, rien ne change                  |
| Poste de dev / conteneur de Claude             | Supabase **local** (CLI + Docker)                  | Développer et tester les migrations      |
| CI GitHub Actions                              | Supabase local démarré dans la CI                  | Tests SQL + tests de contrat à chaque PR |
| `dev` sur Vercel + app Expo                    | Projet Supabase **wenzee-staging** (région Europe) | Tester en vrai, données de démo          |
| `main` sur Vercel (production)                 | Mock jusqu'au jalon C, puis projet **wenzee-prod** | Le site public                           |

Le choix mock / Supabase se fait par variable d'environnement (fixé en S1) : le site garde `VITE_USE_MOCKS`
(`true` = mocks, sinon Supabase avec `VITE_SUPABASE_URL` et `VITE_SUPABASE_PUBLISHABLE_KEY`) ; l'app aura
`EXPO_PUBLIC_USE_MOCKS`, `EXPO_PUBLIC_SUPABASE_URL` et `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (branchés à la bascule, S11). Seule la clé **publique** (« publishable » / anon) va dans le
site et l'app ; la clé secrète (service role) ne quitte jamais Supabase et les secrets de la CI.

## 5. Les points clés par domaine

- **Comptes et connexion** : Supabase Auth, email + mot de passe, avec le **code à 6 chiffres** déjà dessiné (le
  modèle d'email Supabase envoie `{{ .Token }}`). Une table `profiles` est créée automatiquement à chaque inscription
  (trigger) et porte rôles, ville, photo. Google ensuite (S12), Apple avec le lot M16. Côté app, la session est gardée
  dans AsyncStorage.
- **Comptes de démo** : de vrais comptes dans `seed.sql`. Le bouton « comptes de démo » reste sur staging, disparaît
  en production.
- **Identifiants** : des `uuid` en base. `idSchema` accepte déjà n'importe quel texte, donc rien à casser.
- **Photos** : Supabase Storage, deux espaces (`avatars`, `provider-media`), chacun n'écrit que dans son dossier. Les
  images sont compressées avant l'envoi (déjà fait dans l'app avec expo-image-manipulator) : le redimensionnement côté
  Supabase est payant.
- **Messagerie** : Supabase **Realtime** remplace le rafraîchissement toutes les 5 à 7 s. Le masquage des téléphones
  et emails (règle 7) se fait dans la base, au moment où le message est enregistré.
- **Avis** : règle 6 vérifiée par la base ; la note moyenne (règle 8) est recalculée par un trigger.
- **Recherche** : une fonction `search_providers` (filtres, tri, pagination, recherche sans accents). Pas de
  géolocalisation fine au début (liste de villes, comme aujourd'hui).
- **Favoris** : enfin liés au compte (question n° 23) au lieu du navigateur.
- **Admin** : une fonction `is_admin()` utilisée dans les règles d'accès ; chaque décision écrit dans le journal de
  modération.

## 6. Les tests

1. **Tests SQL (pgTAP)** pour les règles d'accès : « un client ne voit pas les demandes d'un autre client », « un
   client ne peut pas modifier un devis ».
2. **Tests de contrat** : les tests actuels des handlers MSW (`mocks/handlers/*.test.ts`) deviennent des tests de
   l'`ApiClient`, lancés deux fois : contre le mock et contre Supabase local. Si les deux passent, les écrans se
   comportent pareil.
3. **Playwright** : les parcours clés actuels restent sur le mock ; on ajoute un petit jeu (inscription, demande de
   devis, acceptation) contre Supabase local à la bascule (S11).

## 7. Le découpage en PR

Chaque PR part de `dev`, vise `dev`, met à jour `agents/` et ne casse rien : tant que la bascule n'est pas faite, le
site et l'app restent sur les mocks.

| PR      | Contenu                                                                                                                                 |
| ------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| **S0**  | Docs : cette stratégie, plan dans `avancement.md`, questions dans `questions-ouvertes.md`                                               |
| **S1**  | Socle : Supabase CLI, dossier `supabase/`, CI qui démarre Supabase local, variable de mode, client Supabase vide                        |
| **S2**  | Comptes : `profiles`, inscription avec code, connexion, mot de passe oublié, Mon compte (nom, ville, mot de passe), comptes de démo     |
| **S3**  | Catalogue et recherche (lecture) : catégories, origines, prestataires, formules, photos, avis publiés, dates indisponibles ; seed → SQL |
| **S4**  | Espace prestataire : onboarding, profil, formules, photos (Storage), soumission (règle 2), pause, agenda                                |
| **S5**  | Demandes de devis et messagerie : règles 3, 4, 7 ; Realtime                                                                             |
| **S6**  | Devis et réservations : `accept_quote` (règle 5), annulation (règle 9), tableau de bord                                                 |
| **S7**  | Avis et signalements : règles 6 et 8                                                                                                    |
| **S8**  | Planificateur d'événements                                                                                                              |
| **S9**  | Admin : modération, signalements, utilisateurs, activité                                                                                |
| **S10** | Compte : photo de profil, suppression RGPD (anonymisation), favoris en base                                                             |
| **S11** | **Bascule** : `dev` (site) et l'app sur wenzee-staging, tâches planifiées `pg_cron`, Playwright contre Supabase                         |
| **S12** | Connexion Google (site + app)                                                                                                           |

Ensuite, le **lot 11** (emails transactionnels avec un service d'envoi comme Resend ou Brevo, suivi des erreurs,
projet de production) mène au **jalon C**, la bêta. La V2 « événements publics » vient après.

## 8. Coûts et limites à connaître

- **Gratuit au début** : 2 projets, 500 Mo de base, 1 Go de photos, assez pour le développement et staging.
- **Piège n° 1** : un projet gratuit se met **en pause après une semaine sans activité** (relance en un clic).
- **Piège n° 2** : les emails envoyés par Supabase lui-même (codes, mot de passe oublié) sont **très limités** en
  nombre. Suffisant pour staging ; avant la bêta il faut un vrai service d'envoi (lot 11).
- **À la bêta** : plan Pro, environ 25 $/mois (sauvegardes, pas de pause).
- **RGPD** : base hébergée en Europe (région Paris ou Francfort).

## 9. Choix par défaut validés avec le plan

- Le site de production reste sur les mocks jusqu'à la bêta ; seul `dev` passe sur staging à S11.
- Google arrive à S12, après le reste.
- Les comptes de démo restent sur staging, jamais en production.
- Mouss crée le projet `wenzee-staging` (région Europe) **avant S2** ; S0 et S1 tournent en local.
