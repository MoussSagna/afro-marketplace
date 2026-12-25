# Architecture

Détail complet et justifications : [`conception/3-architecture-technique.md`](conception/3-architecture-technique.md).
Ce fichier décrit **ce qui existe réellement dans le code**.

## Le monorepo

pnpm workspaces + Turborepo.

```
apps/web/           Le site (React + Vite)
apps/mobile/        L'app mobile (Expo + Expo Router), voir sprint-mobile.md
packages/common/    Code partagé web + mobile, SANS composant visuel (@afro/common)
packages/config/    TypeScript, ESLint, thème Tailwind partagés (@afro/config)
packages/edge-functions/  Tests et types du code des Edge Functions (@afro/edge-functions, depuis le 19/12/2026)
supabase/functions/ Les Edge Functions (Deno) : envoyer-emails, envoyer-push ; leur code commun dans _shared/
agents/             Cette documentation
```

`@afro/common` est **source-only** : pas d'étape de build, les apps importent directement le TypeScript.
Deux points d'entrée : `@afro/common` (tout sauf les mocks) et `@afro/common/mocks` (à ne jamais importer
dans du code de production, seulement dans `apps/web/src/mocks` et les tests).

## `packages/common/src`

| Dossier    | Rôle                                                                                                                                                                                                                       | À savoir                                                                                                        |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `schemas/` | Schémas Zod : entités, formulaires (`…InputSchema`), vues renvoyées par l'API (`views.ts`)                                                                                                                                 | **Source de vérité.** Un fichier par bloc du modèle                                                             |
| `types/`   | Types déduits des schémas (`z.infer`, `z.input` pour les formulaires)                                                                                                                                                      | Ne jamais écrire un type à la main s'il peut être déduit                                                        |
| `rules/`   | Règles métier en fonctions pures                                                                                                                                                                                           | Voir [`regles-metier.md`](regles-metier.md). Pas d'accès réseau, pas de `Date.now()` : la date est un paramètre |
| `api/`     | Interface `ApiClient` (toutes les opérations du MVP) + `createHttpApiClient` ; `geoClient.ts` : l'API Géo de l'État (communes), hors `ApiClient`                                                                           | Chaque réponse est validée par Zod. Erreurs : `ApiError { status, code, message }`                              |
| `queries/` | Hooks TanStack Query + `queryKeys`                                                                                                                                                                                         | Un hook par opération, ajoutés lot par lot                                                                      |
| `mocks/`   | Seed, base en mémoire, handlers MSW                                                                                                                                                                                        | Voir ci-dessous                                                                                                 |
| `utils/`   | `formatPrice`, outils de dates, formulaires partagés site + app (`quoteForm`, `profileForms`, `eventForm`, `eventPlanning`, `money`…), brouillon du panneau des filtres (`filterDraft`), curseur de budget (`budgetRange`) | Les messages d'erreur des formulaires sont des constantes, traduites via `errorKeyOf`                           |

### Le chemin d'une donnée

```
Écran React → hook (queries/) → ApiClient (api/) → fetch /api/...
   → [aujourd'hui] handler MSW (mocks/handlers/) → mockDb + règles (rules/)
   → [PR S1 → S12] Supabase (createSupabaseApiClient, écrans inchangés),
                   voir conception/5-back-end-supabase.md
```

### Le client Supabase (depuis S1)

- `api/apiMode.ts` : `resolveApiMode(env)` → `mock` ou `supabase` (+ URL et clé publique) ; erreur claire si la
  configuration Supabase manque.
- Point d'entrée séparé **`@afro/common/supabase`** (`api/supabase/`), pour que supabase-js ne soit chargé qu'en mode
  Supabase : `createSupabase(config)` (client supabase-js), `createSupabaseApiClient(supabase)`, `pingSupabase`.
- `supabaseOperations(supabase)` assemble les domaines (S2 → S10b) ; un test vérifie que **toutes** les opérations
  de l'ApiClient y sont. `withNotImplemented` complète l'ApiClient : une opération future pas encore branchée
  rejetterait avec `ApiError(501, …, 'not_implemented')`.
- `storage.ts` : les photos (data URL des formulaires) déposées dans Storage, dossiers `provider-media/<profil>` et
  `avatars/<compte>`.
- Un fichier par domaine : `accounts.ts` (S2), `catalogue.ts` (S3 : lit les vues `public_providers` /
  `public_reviews` et appelle les fonctions SQL `search_providers`, `search_price_histogram`, `provider_unavailable_dates` par `rpc`),
  `myProvider.ts` (S4 : espace prestataire, photos dans le dossier Storage `provider-media`), `requests.ts` (S5 :
  demandes et messagerie, vues `my_quote_requests` / `my_conversations`, temps réel avec `subscribeToMessaging` ;
  actions du mode sélection par la fonction `update_my_conversations`, état par participant dans `conversation_states`), `bookings.ts` (S6 : devis,
  réservations, tableau de bord, vue `my_bookings`), `reviews.ts` (S7 : avis, réponses, vue
  `my_received_reviews`, signalements ; la note du prestataire est tenue à jour par un trigger), `events.ts` (S8 : planificateur,
  vue `my_events`, statuts calculés par les règles TypeScript), `admin.ts` (S9 : décisions par fonctions SQL
  avec journal, écrans assemblés par `utils/adminViews.ts`, le même code que le faux serveur), `eventNeeds.ts` (besoins publiés :
  le client par les tables, le prestataire par des fonctions SQL qui ne renvoient que les champs permis), `eventFinances.ts` (budget détaillé d'un
  événement : fonctions SQL qui renvoient le budget à jour), `eventChecklist.ts` (checklist d'un événement, même principe), `favorites.ts` (S10b :
  favoris du compte, table `favorites`). Côté écrans, `queries/useFavoritesSync.ts` relie le store local des
  favoris (site et app) au compte connecté ; il est monté par `FavoritesSync` dans `AppProviders`. `errors.ts` traduit
  les erreurs Supabase en `ApiError` avec les **codes du faux serveur** ; `mappers.ts` convertit les lignes
  (snake_case) et les valide par Zod.
- **Erreurs métier SQL** : une fonction ou un trigger lève le message avec l'indice `hint = '409:gallery_full'`
  (statut HTTP et code) ; `fromDbError` le traduit en `ApiError(409, message, 'gallery_full')`.
- **Tests de contrat** (`api/contract/`) : `<domaine>.contract.ts` décrit les scénarios avec un `ContractHarness`
  (client neuf, ids du seed, dernier code reçu, `backdateBooking` / `deleteReview` pour tester les avis…). Joués par `<domaine>.mock.test.ts` (faux serveur, `mockHarness`)
  et `supabase/<domaine>.supabase.test.ts` (Supabase local, `supabaseHarness` : codes lus dans Mailpit).
- **Tâches de nuit** : `pg_cron` dans la base (migration `taches_planifiees`, S11a). **Déploiement** : le workflow
  « Base staging » applique les migrations sur wenzee-staging à chaque fusion dans `dev`.
- **Playwright contre Supabase** : `apps/web/playwright.supabase.config.ts` (dossier `e2e-supabase/`, build dans
  `dist-supabase/`), à côté des tests Playwright sur les mocks (`e2e/`).
- **App mobile** (S11b) : `apps/mobile/src/lib/api/client.ts` choisit la source comme le site
  (`EXPO_PUBLIC_USE_MOCKS`, `true` par défaut ; sinon `EXPO_PUBLIC_SUPABASE_URL` + clé publique). En mode Supabase,
  la session est gardée dans AsyncStorage (`createSupabase(config, { storage })`) et se renouvelle quand l'app est à
  l'écran ; `usesDemoData` cache « Réinitialiser les données de démo ». Les photos partent en `ArrayBuffer`.
- **Connexion Google** (S12) : `startGoogleSignIn` / `completeGoogleSignIn` (flux PKCE de Supabase : le retour porte
  `?code=…`). Site : `GoogleCallbackPage` sur `/connexion/google` ; app : `expo-web-browser` et
  `wenzee://connexion/google`. Le faux serveur simule Google (code `demo-google`, compte « Awa Google »).
- `mocks/seedSql.ts` (non exporté) : génère `supabase/seed.sql` depuis `buildSeed` (`pnpm db:seed-sql`).
- Tests `*.supabase.test.ts` : exclus de `pnpm test`, lancés par `pnpm test:supabase` contre la base locale
  (`vitest.supabase.config.ts`, adresse et clé fournies par `scripts/with-supabase-env.mjs`).
- `supabase/` à la racine : `config.jsonc` (généré par le CLI, ignoré par Prettier), `migrations/`, `seed.sql`,
  `tests/` (pgTAP). Une migration par PR (socle, comptes, catalogue…).
- Règle des vues publiques : quand une table contient des colonnes privées (SIRET, motif…), le public la lit par une
  **vue** qui ne montre que les lignes et colonnes publiques ; la table elle-même reste fermée.
- **Notifications et e-mails** (lot 11, depuis le 19/12/2026) : la base remplit seule la table `notifications` par des
  déclencheurs (`queue_notification`, seulement si quelqu'un est connecté) ; l'envoi des e-mails est fait à part, par
  l'Edge Function `envoyer-emails` (PR E2), qui prend les lignes `email_status = 'pending'`
  (`claim_notification_emails`, clé secrète seulement), écrit l'e-mail et l'envoie par l'API de Brevo, puis note le
  résultat (`record_notification_email` : envoyé, à réessayer, abandonné, pas d'e-mail). Une action ne dépend donc
  jamais du service d'envoi. Pour une nouvelle notification : une valeur de `notification_type`, son groupe dans
  `notification_prefs_group`, un déclencheur, un test pgTAP, puis son modèle dans `_shared/emails/templates.ts` et
  ses tests. L'e-mail du lundi (checklist) ne vient pas d'un déclencheur mais d'une tâche planifiée, `queue_weekly_task_emails`.
- **Notifications push** (sprint 15, en cours) : la table `push_devices` garde les téléphones à prévenir. On n'y écrit que
  par `register_push_device`, qui reprend le jeton à l'ancien compte du téléphone. L'app doit appeler
  `unregisterPushDevice` **avant** `signOut` (après, il n'y a plus de session). L'envoi suit le même chemin que les e-mails, avec
  son propre état (`push_status`) : `queue_notification` → tâche `wenzee-envoyer-push` → Edge Function `envoyer-push`
  (`claim_push_notifications`, `record_push_notification`, code dans `_shared/push/`). Le `data` de chaque notification
  donne à l'app son type et les identifiants utiles pour ouvrir le bon écran.
  Dans l'app : `apps/mobile/src/features/notifications/` (`PushNotifications` monté dans `app/_layout.tsx`). Une nouvelle
  notification demande aussi sa ligne dans `notificationHref` (`push.ts`).
- **Edge Functions** : Deno lit `supabase/functions/` ; tout le code utile est dans `_shared/` (TypeScript sans
  dépendance, imports en `.ts`, ni `Deno` ni `npm:`), pour être testé par Vitest et vérifié par `tsc` dans
  `packages/edge-functions` (ses tests importent `../../../supabase/functions/_shared/…`). Le `index.ts` de chaque
  fonction ne fait que lire les secrets et brancher les morceaux ; il n'est vérifié que par Deno. Pas de `package.json`
  dans `supabase/functions/` : Deno l'utiliserait pour résoudre les imports.
- Site : `apps/web/src/app/apiClient.ts` (`createAppApiClient`) choisit le client au démarrage (`main.tsx`) et le
  passe à `App` → `AppProviders`. L'app mobile passe sur Supabase avec `EXPO_PUBLIC_USE_MOCKS=false` (S11b).

### Les mocks

- `mocks/seed/` : le jeu de démo. `buildSeed(now)` construit toutes les tables avec des dates **relatives à `now`**
  (une réservation « dans 20 jours » le reste). Les champs dérivés (note moyenne, prix « à partir de », totaux,
  masquage) sont calculés avec les règles.
- `mocks/data.ts` : `mockDataSchema` (une table par entité) et le type `MockData`.
- `mocks/db.ts` : `createMockDb()` : `data`, `update(fn)` (modifie puis sauvegarde), `reset()`, `newId(prefix)`,
  `now()`, `enablePersistence(storage)`.
- `mocks/handlers/` : un fichier par ressource, chacun exporte `xxxHandlers(db)`. `createHandlers(db)` les assemble.
  `handlers/http.ts` : `apiError(status, code, message)` et `currentUser(db, request)`.
- `mocks/mappers.ts` : `toProviderCard`, `toPublicUser` (ce qu'on a le droit de montrer).
- `mocks/index.ts` exporte le singleton **`mockDb`** et **`handlers`** (branchés dessus).

### L'API Géo (autocomplétion des villes)

`api/geoClient.ts` appelle directement `https://geo.api.gouv.fr/communes` (service public, sans clé) : ce n'est pas
notre back-end, donc pas dans l'`ApiClient`, et le même appel sert en mode mock et Supabase. `useCommuneSearch(texte)`
(`queries/`) attend 300 ms après la frappe. Le faux service est `geoHandlers` (`mocks/handlers/geo.ts`), **pas** dans
`handlers` : on l'ajoute là où on veut couper Internet (tests Vitest, Playwright en mode `e2e`). Côté site, le champ
réutilisable est `components/CityCombobox.tsx` (shadcn Command + Popover).

Authentification mockée : le jeton est `demo:<userId>`, envoyé en `Authorization: Bearer …`
(option `getToken` de `createHttpApiClient`).

Dans le navigateur, `apps/web/src/mocks/browser.ts` active la persistance `localStorage`.
Dans les tests web, `apps/web/src/test/setup.ts` appelle `mockDb.reset()` après chaque test.

### Ajouter une opération (recette)

1. Schéma(s) dans `schemas/` (+ test si validation non triviale), type dans `types/`.
2. Signature dans `ApiClient` (déjà présente pour tout le MVP) et route dans `httpApiClient.ts` (déjà présente).
3. Handler dans `mocks/handlers/<ressource>.ts`, qui **utilise les règles** et renvoie `apiError(...)` en cas de refus.
4. Test du handler via `createHttpApiClient` (voir `api/httpApiClient.test.ts`).
5. Hook dans `queries/` + clé dans `queryKeys.ts`, invalidations après les mutations.
6. Écran dans `apps/web/src/features/<fonctionnalité>/` + test fonctionnel + parcours Playwright si c'est un parcours clé.

## `apps/web`

### Routes et espaces (lot 2)

| Espace           | Préfixe                                                                                                     | Garde                                                            | Gabarit                                   |
| ---------------- | ----------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- | ----------------------------------------- |
| Public (client)  | `/`, `/recherche`, `/categories/:slug`, `/favoris`                                                          | `<ClientSideOnly />` : prestataire connecté → `/pro`             | `PublicLayout`                            |
| Public           | `/prestataires/:slug`, `/comment-ca-marche`, `/faq`, pages légales, `/deconnexion`                          | aucune (fiche : un prestataire ne voit que la sienne, en aperçu) | `PublicLayout`                            |
| Visiteurs        | `/devenir-prestataire`                                                                                      | `<VisitorOnly />` : connecté → son espace                        | `PublicLayout`                            |
| Authentification | `/connexion`, `/inscription`, `/mot-de-passe-oublie`                                                        | aucune                                                           | `AuthLayout` (écran partagé, sans navbar) |
| Client           | `/espace/…` (demandes, reservations, messages, avis, compte), `/prestataires/:slug/demande`                 | `<RequireAuth area="client" />` : prestataire → `/pro`           | `ClientLayout` (onglets)                  |
| Événements       | `/evenements/…` (planificateur : liste, nouveau, détail, modifier, devis, `besoins/…` ; `ajouter` redirige) | `<RequireAuth area="client" />`                                  | `EventsLayout` (navbar seule)             |
| Prestataire      | `/pro/…` (tableau de bord, demandes, devis, messages, agenda, avis, profil, compte, onboarding)             | `<RequireAuth area="provider" />` : client → `/espace/demandes`  | `ProLayout` (menu latéral)                |
| Admin            | `/admin/…` (prestataires, signalements, utilisateurs)                                                       | `<RequireAuth area="admin" />` → sinon « Accès refusé »          | `AdminLayout` (menu brun, sans pied)      |

Comptes séparés (V2-1a) : les gardes et les menus s'appuient sur les fonctions pures de
`src/features/auth/lib/areaAccess.ts` (`areaRedirect`, `clientSideRedirect`, `visitorOnlyRedirect`, `homeFor`,
`accountUrlFor`), elles-mêmes bâties sur les règles partagées `canAccessClientArea` / `canAccessProArea` de
`@afro/common`. Non connecté sur une page protégée : `/connexion?retour=…`, sauf `/evenements` et `/espace/messages` (et ses
conversations), qui montrent sur place un bloc « Connecte-toi » (`SignInRequired`, comme l'app) puis la page une fois connecté. Plus de bascule « mode client / mode pro ».

Toutes les adresses sont dans `src/app/routes.tsx`. Chaque page est une route `lazy` vers `src/features/<fonctionnalité>/pages/…`
(le helper `soon()` des pages « Bientôt disponible » a été retiré au lot 9 : toutes les pages du MVP existent).
Pages publiques de contenu (P7) : `/comment-ca-marche`, `/faq`, `/cgu`, `/mentions-legales`, `/confidentialite`
(`features/static/`, gabarit `StaticPage`).

### Session

`src/stores/session.ts` (Zustand + localStorage) : `user`, `token`, `signIn`, `signOut` (`lastSpace` retiré avec les
comptes séparés, V2-1a).
`AppProviders` passe `getToken` à l'ApiClient. Pour se déconnecter, on navigue vers `/deconnexion`
(fermer la session depuis une page protégée déclencherait sa garde). Dans les tests :
`renderRoute(url, { as: 'user-aissatou' })` ouvre une session ; `setup.ts` la ferme après chaque test.

Autres stores : la navbar transparente (`navbarOverlay`), la navbar masquée sur téléphone (`phoneNavbar`) et la barre
d'onglets du bas masquée (`mobileTabBar`) sont des compteurs « tant qu'un composant le demande », tous fabriqués par
`createRequestCounter()` (`src/stores/requestCounter.ts`). Initiales d'un avatar sans photo : `src/lib/initials.ts`.

- `src/app/` : `App`, `AppProviders` (QueryClient + ApiClient), `routes.tsx`, layouts.
- `src/features/<fonctionnalité>/` : `components/`, `pages/`, et leurs tests à côté.
- `src/features/home/` : le **feed de découverte** de l'accueil (V2, 06/12/2026), assemblé par
  `features/search/pages/HomePage.tsx` : la recherche guidée `SearchBar` (ci-dessous), `FeedCategoryFilters`
  (11 pilules, filtre dans l'adresse `?filtre=`), `MasonryFeed` (colonnes + transition de filtre, défilement infini)
  et `MasonryCard` (photo, infos toujours visibles, cœur une fois connecté ; clic : View Transition vers la couverture
  de la fiche, `src/lib/viewTransitions.ts`, fiche préchargée par `usePrefetchProvider`). Logique pure dans `lib/` : `feedFilters.ts` (chaque pilule traduite
  en filtres de la recherche existante), `masonry.ts` (formats des photos, répartition « colonne la moins haute »,
  colonnes par largeur), `useFeedColumns.ts`, `useHomeFeed.ts` (`useInfiniteProviderSearch` + état « en attente »).
  Détail et mesures : [`docs/feed-accueil-validation.md`](../docs/feed-accueil-validation.md).
  `HowItWorksSection` (+ `lib/howItWorks.ts`) reste ici, utilisée par la page `/comment-ca-marche`.
  La recherche de l'accueil est `features/search/components/SearchBar.tsx`, qui assemble la recherche guidée façon Airbnb
  de `features/search/components/guided-search/` : `SearchPill` (pilule, tablette et ordinateur), `MobileSearch`
  (plein écran par étapes, téléphone), `HeaderSearch` (version compacte de la navbar sur l'accueil), `useGuidedSearch`
  (logique commune) ; brouillon partagé et suggestions dans `features/search/lib/searchDraft.ts`.
- `src/features/search/` (résultats, P2 et P4) : `SearchResults` assemble `ResultsSearchBar` (la recherche guidée, avec l'action
  « Rechercher » fournie par `GuidedSearchActionContext`),
  `SearchFilters` (colonne ou panneau mobile), `ViewToggle` (Liste / Grille, store `lib/resultsView.ts`),
  `ProviderCard` (`layout` grid | list, `FavoriteButton`) et `Pagination` (`lib/pageRange.ts`). Les filtres vivent dans
  l'adresse (`lib/useSearchFilters.ts`). Favoris : `src/stores/favorites.ts` (localStorage).
- `src/features/favorites/` (page `/favoris`) : `FavoritesPage`, `lib/useFavoriteProviders.ts` (recherche par `ids`),
  `lib/favoritesView.ts` (ordre des cœurs, pastilles par catégorie, filtre ; même logique que l'app mobile).
- `src/features/provider-profile/` (fiche prestataire, P5) : `ProviderProfilePage` assemble `ProfileCover` (photo plein
  écran, navbar transparente via `stores/navbarOverlay.ts`) avec `ProviderIdentity` posée dessus, puis `ProfileTabs`
  (Tabs Radix, état React `tab` ; liste dans `lib/profileTabs.ts`) : `AboutSection` (+ `AvailabilityCalendar`),
  `OfferingList`, `Gallery`, `ReviewList` ; à droite `ContactPanel` (collant sur ordinateur). `PhotoLightbox` : la
  visionneuse partagée. Fonctions d'affichage pures dans `lib/profileDisplay.ts`, icône par famille dans
  `lib/categoryIcon.ts`.
- `src/features/auth/` (connexion simulée, P8) : `AuthLayout` (écran partagé photo | formulaire, route parente des
  3 pages) ; `LoginPage` (email + mot de passe via `useSignIn`, `SocialButtons` simulés, `DemoAccounts`),
  `SignUpPage` (`useSignUp` puis `useVerifyOtp`), `ForgotPasswordPage` (`useForgotPassword` puis `useResetPassword`) ;
  `AuthInput` / `PasswordInput` (champ à icône, œil), `PasswordRules` ; `lib/useCompleteSignIn.ts` (fin commune de
  toute connexion, `useAuthLink` garde `?retour=`). Schémas des formulaires : `@afro/common` `utils/authForms.ts`.
  Morceaux partagés par les pages ET la fenêtre de connexion (`AuthModal`, `AuthModalForms`), variante `page` ou
  `modal` : `components/AuthFormParts.tsx` (`AuthTextField`, `AcceptTermsField`, `AuthSubmitButton`, `ApiErrorAlert`,
  `AUTH_LINK`), `components/VerifyEmailCode.tsx` (2ᵉ étape de l'inscription), `lib/useSignUpSubmit.ts` (envoi de
  l'inscription, e-mail déjà pris sous le champ).
- `src/features/client-dashboard/` (tableau de bord client, en haut de `/espace/demandes`) : `ClientDashboardSummary`
  (calcule les chiffres avec `useQuoteRequests`, `useBookings`, `useUnreadCount`), `WelcomeBanner`, `DashboardStats`.
  Les onglets de l'espace client : `SpaceNav` variante `tabs` (icônes seules sur téléphone si un libellé ne
  tient pas sur une ligne : `useLabelsFit`). Défilement entre les pages : `app/RootRoute.tsx`
  (en haut à chaque nouveau chemin ; pas au chargement, pas sur « retour »).
- `src/features/admin/` (back-office, A1 à A4) : `AdminLayout` (dans `app/layouts/`) = `AdminSidebar` (menu brun
  `SpaceSidebar`, partagé avec `ProSidebar`) dès 1024 px ; en dessous, `Navbar appShell hideFromDesktop` +
  `AdminNotifications` et le même `AdminSidebar inDrawer` dans le tiroir ☰ (17/12/2026). Vue d'ensemble : `AdminPageHeader`,
  `AdminStatsGrid`, `AdminPriorityTasks`, `AdminRecentActivity` (`useAdminActivity`), `AdminQuickActions`,
  `AdminPanel` ; fonctions pures dans `lib/` (`priorityTasks`, `activityDisplay`, `initials`). Page « Prestataires » : `ProvidersPage`
  (`useAdminProviders`, calcul partagé `searchAdminProviders`), menu ⋮ `ProviderActionsMenu` (`useUpdateAdminProvider`, fonction SQL `admin_update_provider`). Page « Utilisateurs » : `UsersPage` (`useAdminUsers`, calcul partagé `searchAdminUsers`), onglets `AdminTabs` (partagés) ; fiche `UserDetailsPage` (`useAdminUser`, `buildAdminUserDetails`, fonction SQL `admin_user_activity`). Tableaux :
  `AdminTable` / `AdminRow` / `AdminCell` (cartes sous 768 px), `StatusPill`, `AdminFeedback` ; `ReasonDialog`
  pour les décisions à motif.
- `src/features/events/` (planificateur, page « Événements ») : `EventsPage`, `EventFormPage` (création ET
  modification, 3 étapes, `lib/eventDraft.ts`, `lib/eventSteps.ts`), `EventDetailsPage`, `EventNeedFormPage` et `EventNeedPage` (publier un besoin, `components/needs/`), l'onglet Budget (`components/budget/`), `AddProviderRedirect`
  (ancienne adresse `/ajouter` → recherche « pour un événement »), `RequestQuotesPage` ; `components/AddToEventButton`
  (fiche prestataire), `EventSearchBanner` et `AddToEventCardButton` (recherche « pour un événement »,
  `lib/eventSearch.ts`, `lib/useEventSearchContext.ts`).
  Affichage : `lib/eventDisplay.ts` (icônes et photos par type, tons des statuts, familles conseillées).
- `src/features/opportunities/` (« Publier un besoin », côté prestataire) : `OpportunitiesPage`, `OpportunityPage`,
  `components/ProposalForm`, `lib/opportunityDisplay.ts` (tri, délai, état), `lib/useOpenOpportunities.ts` (pastille, tableau de bord).
- `src/features/messaging/` (messagerie C4 / S5) : `MessagesPage` (liste OU fil sur téléphone, selon l'adresse) ; sur
  téléphone (`useIsPhone`), `PhoneConversationList` (titre, loupe, pastilles `?filtre=`, lignes façon app) et le fil en plein
  écran ; `lib/conversationFilters.ts` (filtres, recherche, étiquettes, séparateurs de jour). Le statut des demandes vient de
  `useQuoteRequests`, comme `useConversationList` dans l'app : le résumé d'une conversation ne le contient pas.
  Liste commune téléphone / ordinateur : `lib/useConversationRows.ts` (pastilles, filtre, lignes), `ConversationFilterPills`.
  Mode sélection (« ⋮ » → « Choisir des discussions ») : `lib/useConversationSelection.ts` (`useSelectionMode` :
  sélection, actions, confirmation) et `components/selection/SelectionControls.tsx` (menu, en-tête, case ronde, barre
  d'actions, confirmation) ; textes et logique dans `@afro/common` `utils/conversationSelection.ts` (mêmes textes que
  l'app, `messages.selection` de l'i18n). Sur téléphone, la barre d'actions remplace la barre d'onglets
  (`stores/mobileTabBar.ts`, `useHideMobileTabBar`). Dans l'app, même découpage : `features/messaging/selection/`
  (`useSelectionMode`, `SelectionControls`).
- `src/features/account/` (« Mon compte », C8) : `AccountPage` (rubrique dans `?rubrique=`, `lib/accountSections.ts` ;
  sur téléphone, `useIsPhone` : accueil façon app `AccountHome` + `lib/accountHome.ts`, puis rubrique en plein écran),
  `AccountNavigation`, `PersonalInformation` + `ProfilePhotoEditor`, `NotificationSettings`, `SecuritySettings`
  (mot de passe, suppression du compte), `AccountPreferences` ; `lib/useSaveAccount.ts` (enregistrement partiel à
  partir du compte de la session), `lib/useUnsavedChangesGuard.tsx`. Bannière partagée avec le tableau de bord :
  `components/layout/SpaceBanner.tsx`. Interrupteur : `components/ui/switch.tsx`.
- `src/components/Toaster.tsx` + `src/stores/toasts.ts` : les toasts de toute l'application (`toast({ title,
description, action })`), montés une fois dans `RootRoute`. `src/components/ConfirmDialog.tsx` : confirmer une
  action sensible (focus sur « Annuler »).
  `src/components/FormDialog.tsx` : une fenêtre avec un petit formulaire qui envoie une action (annuler une
  réservation, décliner une demande, accepter un devis), erreur du serveur et fermeture gérées. Listes du back-office :
  `features/admin/components/AdminListControls.tsx` (recherche, menus de filtre et de tri, pages).
- Onglet Invités d'un événement (`features/events/components/guests/`) : `GuestsTab` → hook `useGuestsView` (état,
  actions) → `GuestsPhoneView` ou `GuestsDesktopView`. Import CSV : `GuestImportDialog` + une étape par fichier dans
  `guests/import/`.
- `src/components/layout/Navbar.tsx` : **la navbar de toutes les pages** (4 gabarits). Depuis la V2 (06/12/2026) : pleine
  largeur, transparente en haut de la page puis fond blanc au défilement (logo et boutons clairs tant qu'elle est
  transparente sur une photo), logo à gauche, **Profil** (`UserMenu variant="icon"` une fois connecté, sinon lien
  « Se connecter ») et **Hamburger** (menu latéral avec toutes les pages, à toutes les tailles) à droite ; aucun lien au centre.
  `overlay` sur l'accueil et la fiche prestataire (fixe, posée sur la photo ; recherche compacte avec `withSearch`, accueil
  seulement) ; ailleurs collée en haut. `spaceLabel` (badge d'espace) et `children` (bascule client ↔ prestataire) dans les
  espaces. `appShell` (back-office) : l'ancienne barre brune, sans hamburger ni animation au défilement, avec `leading`
  (bouton du tiroir) et `accountLabel` (« Admin »). `tabBar={false}` retire la barre d'onglets du bas (plus utilisé
  depuis que l'espace pro a la sienne, 15/12/2026).
- Téléphone, côté client et visiteur (10/12/2026) : `Navbar` est toujours masquée sous 768 px ; sans onglets ni
  en-tête de page, elle pose `PhoneFallbackHeader` (« Retour »). `usePhonePageHeader` : l'en-tête d'une page
  simple (Ajouter un prestataire, Demander les devis, Demander un devis). Admin : navbar inchangée.
- Espace pro sur téléphone (15/12/2026) : même règle, avec `MobileTabBar side="provider"` (onglets `PRO_TABS` de
  `@afro/common` : Tableau, Demandes, Messages, Agenda, Profil → `/pro/compte` ; verre `TAB_BAR_GLASS.pro` ; pastilles
  « à traiter » et « non lus »). `hasTabBar(pathname, side)` : pas d'onglets sur `/pro/messages/:id`,
  `/pro/demandes/:id/devis`, `/pro/onboarding`. Un prestataire hors de `/pro` garde la navbar. `ProLayout` n'a plus la
  rangée de liens du haut ; « Mon compte » d'un prestataire ajoute le groupe « Mon espace pro » (fiche, avis).
- Espace pro sur ordinateur (15/12/2026, sprint 1 de [`sprint-espace-pro-web.md`](sprint-espace-pro-web.md)) :
  `ProLayout` pose à partir de 768 px le **menu latéral brun** `ProSidebar` (`app/layouts/ProSidebar.tsx`, collant,
  pleine hauteur : logo, liens avec pastilles « à traiter » / « non lus », « Ma page publique » si la fiche est
  publiée, carte « Booste ta visibilité » bientôt disponible ; rétractable depuis le 16/12/2026 : 280 px ou 76 px aux icônes avec
  infobulles, état dans `stores/proSidebar.ts`) et cache la navbar (`<Navbar hideFromTablet />`). Le
  tableau de bord (`features/dashboard/`) lit ses chiffres dans les règles `@afro/common` `rules/providerDashboard.ts`
  (expirent sous 48 h, avis sans réponse, devis acceptés ce mois, performances sur 30 jours, complétude de la fiche),
  calculées côté client : pas de changement d'API.
- « Demandes reçues » du prestataire (15/12/2026, sprint 2) : `features/quote-requests/pages/ProRequestsPage.tsx`
  (5 onglets, recherche, filtre de date, tri, tableau sur ordinateur, cartes `RequestCard` sur téléphone via
  `useIsPhone`) ; règles `@afro/common` `rules/providerRequests.ts`. `RequestsPage` ne sert plus qu'au client.
- Détail d'une demande du prestataire (15/12/2026, sprint 3) : `ProRequestDetailPage.tsx` (en-tête photo, 6 cases,
  actions, client, suivi) ; règles `rules/providerRequestDetail.ts`. `RequestDetailPage` ne sert plus qu'au client.
- « Réservations » du prestataire (15/12/2026, sprint 4) : `/pro/reservations`, `features/bookings/pages/ProBookingsPage.tsx`
  (3 onglets, cartes) ; règles `rules/providerBookings.ts`. La page du client reste `BookingsPage`.
- « Ma page publique » (15/12/2026, sprint 5) : `/pro/ma-page`, `provider-profile/pages/MyPublicPage.tsx` rend
  `ProviderProfilePage` avec `embedded` (couverture `compact`, panneau « Demander un devis » désactivé, pas d'en-tête
  de téléphone) sous un bandeau d'aperçu.
- Agenda du prestataire (16/12/2026, sprint 6) : `/pro/agenda`, `features/agenda/pages/AgendaPage.tsx` ; la règle
  `rules/providerAgenda.ts` (`providerAgendaByDay`) range par jour les réservations (non annulées) et les demandes en
  attente (à traiter ou devis envoyé), à partir de `useBookings` et `useQuoteRequests`. Jours bloqués :
  `useMyUnavailabilities`. Le réglage par jour s'ouvre dans un `Dialog`.
- Messagerie sur ordinateur et tablette, **la même pour les deux espaces** (pro au sprint 7, 16/12/2026 ; client
  le 20/12/2026) : `MessagesPage` pose deux cartes, `messaging/components/ConversationList.tsx` (`side`, recherche,
  pastilles Toutes / Non lus / Demandes pour le pro, Toutes / Non lus / Devis pour le client, + « ⋯ ») et
  `ConversationThread` (en-tête `DesktopThreadHeader`, carte `RequestCard` avec des textes par côté, séparateurs
  de jour, menu « ⋮ »). Filtre `demandes` (`REQUESTS_FILTER`, demandes à traiter) côté pro seulement
  (`useConversationRows` `withRequestsFilter`). Téléphone : `ConversationList side="provider" phone` pour le pro,
  `PhoneConversationList` (façon app) pour le client.
- `src/components/layout/MobilePageHeader.tsx` (10/12/2026) : **l'en-tête d'une page plein écran sur téléphone**
  (fiche prestataire, « Mon événement »), qui remplace la navbar sous 768 px (`useHidePhoneNavbar`) : Retour, titre
  au centre (`StickyTitle`), actions en `MobileHeaderButton` ; fond qui apparaît au défilement (`useScrolledPast`).
  Hauteur : `MOBILE_PAGE_HEADER_HEIGHT`. Voir `conventions.md`.
- `src/components/layout/HamburgerMenu.tsx` : le menu Hamburger de la navbar. Visiteur : menu déroulant (Langue,
  Devenir prestataire, Se connecter ou s'inscrire) ; connecté : le menu latéral `SignedInMenu` (08/12/2026) :
  Recherche, Favoris, Événements, Messages (pastille des non-lus, 20/12/2026), Profil | Notifications (`/espace/compte?rubrique=notifications`), Langue |
  Se déconnecter (rouge `text-destructive`, confirmation `ConfirmDialog`). Séparateurs : le style de
  `DropdownMenuSeparator` (`SEPARATOR`, pas de composant Separator de shadcn dans le projet).
- `src/components/layout/MobileTabBar.tsx` (+ `mobileTabs.ts`, `hasTabBar`, `useTabBarCollapse`) : copie exacte de
  la `GlassTabBar` de l'app (rétraction en rond comprise) ; toutes ses valeurs viennent de
  `packages/common/src/utils/tabBar.ts`, lues aussi par l'app (verres : contraste ≥ 4,5:1 vérifié dans le pire cas,
  halo autour des icônes et des noms, voile presque opaque sans `backdrop-filter`, voir `index.css`). Sur téléphone (moins de 768 px), la
  navbar du haut disparaît là où s'affiche la barre d'onglets en
  verre de l'app mobile (Recherche, Favoris, Événements, Messages, Profil, mêmes mots que `tabs.*` de `@afro/common/i18n` ;
  déconnecté, « Profil » devient « Connexion », choix fait par `tabLabelKey` de `@afro/common`, comme dans l'app),
  vers des pages existantes. Absente sur les pages que l'app ouvre par-dessus les onglets (fiche prestataire, conversation,
  pages d'un événement). Sa place en bas de page est réservée dans `index.css` (`body:has([data-mobile-tab-bar])`).
- `src/components/layout/SiteFooter.tsx` : **le pied de page de toutes les pages** (4 gabarits). Contenu dans
  `footerContent.ts` (liens, réseaux sociaux), `SocialIcon.tsx`.
- `src/lib/errorMonitoring.ts` : **suivi des erreurs** en production. `captureError` reçoit les erreurs de TanStack Query
  (`queryClient.ts`), du routeur (`App.tsx`) et du démarrage (`main.tsx`) ; `sentry.ts` (chargé à la demande) capte celles que
  personne n'attrape et retire les données personnelles. Éteint sans `VITE_SENTRY_DSN` ou avec les mocks.
- `src/app/ErrorPage.tsx` : la page « Un problème est survenu » (`ErrorBoundary` de la route racine, et démarrage raté dans
  `main.tsx`). Sans API, routeur ni store, et jamais « lazy ».
- `public/images/hero/` et `public/images/categories/` : photos WebP de l'ancien accueil, encore utilisées par la
  connexion, « Mon compte », le tableau de bord client et les événements.
- `src/components/ui/` : composants shadcn/ui copiés dans le projet (modifiables).
- `src/test/` : `setup.ts`, `server.ts` (MSW Node : `handlers` + `geoHandlers`), `renderRoute.tsx`.
- `e2e/` : Playwright (projets `desktop` et `mobile`).
- MSW actif si `VITE_USE_MOCKS=true` ; sinon le site parle à Supabase (`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`) (`.env.development`, `.env.e2e`, et `.env.production` pour le site
  Vercel tant qu'il n'y a pas de back-end).
- `vercel.json` : pages fixes → `<page>.html`, catégories → `categories/<slug>.html`, fiches → `api/seo.ts`, toutes les autres URL →
  `app.html` (application à page unique ; voir Référencement ci-dessous).
- **Référencement (SEO)** : `src/lib/seo.ts` (fonctions pures : `buildPageHead` = titre, description, canonical,
  Open Graph, Twitter Card, `robots` ; `isIndexablePath` ; sitemap, robots.txt, JSON-LD des fiches), appelé par
  `src/hooks/usePageMeta.ts` (`usePageMeta(titre, description, { image, noindex })`, une fois par page) et par le
  plugin Vite (`vite.config.ts`). Adresse publique : `src/lib/siteUrl.ts` (`VITE_SITE_URL`, calculée par
  `vite.config.ts` depuis `SITE_URL` ou le domaine de prod Vercel, aussi lue par `index.html`). Image de partage par
  défaut : `public/og-wenzee.jpg` (1200 × 630). Textes des pages fixes et des catégories : `src/lib/pageMeta.ts`. Pré-rendu des en-têtes au build (SEO-2) :
  `prerenderPlan`/`renderPageHtml`, fichiers `*.html`, `app.html`, `404.html`, réécritures de `vercel.json`. Fiches prestataires (SEO-3) et plan du site sur Supabase (SEO-4) : fonction Vercel `api/seo.ts` →
  `src/server/providerPage.ts`, `src/server/sitemap.ts` (lecture REST : `src/server/supabaseRest.ts`) (imports relatifs en
  `.js`, exigés par Node en modules ES). Plan SEO-1 → SEO-5 : `avancement.md` et question n° 116.

## `apps/mobile` (depuis le lot M1)

Plan complet : [`sprint-mobile.md`](sprint-mobile.md).

Comptes séparés dans l'app (23/12/2026) : il n'y a plus de « mode » retenu, tout part du type du compte connecté.
`features/auth/accountArea.ts` (`homeFor`, `landingFor`, fonctions pures) dit où arrive chaque compte ; `ClientSideOnly`
(onglets du client) et `ClientOnly` (demandes, événements, devis…, avec connexion) renvoient un prestataire sur `/pro` ;
`ProOnly` renvoie un client sur la Recherche, et montre « Crée ton profil prestataire » (vers le site) à un prestataire
sans profil. Tout nouvel écran du client passe par `ClientOnly`, tout nouvel écran `/pro` par `ProOnly`.

```
apps/mobile/
  app/                 Les écrans pour Expo Router : un fichier = une adresse
  app/(tabs)/          Les 5 onglets du client (Recherche « / », Favoris, Événements, Messages, Profil = compte) ;
                       « (tabs) » ne compte pas dans l'adresse. app/demandes.tsx : « Mes demandes », hors onglets
  app/pro/             L'espace prestataire (comptes prestataire seulement) : une pile ; dessous app/pro/(tabs)/ (les 5 onglets bruns, /pro…),
                       par-dessus /pro/demande/[id], /pro/devis/[id], /pro/conversations/[id] et /pro/compte (sans barre d'onglets)
  app/(auth)/          Les écrans de connexion (/bienvenue, /inscription, /verification, /connexion…)
  src/features/        Le code des écrans, par fonctionnalité (comme le web) ; app/ ne fait que les réexporter
  src/components/ui/   Composants de base (Button, Input, Card…), équivalents des composants shadcn du site
  src/components/brand/ Logo Wenzee (SVG), WenzeeLoader (le logo du splash en boucle), logoPaths (tracés partagés)
  src/lib/cn.ts        cn(), formatRating(), initials()
  src/lib/api/         Le client API de l'app (celui de common) + mockFetch (handlers MSW sans réseau)
  src/lib/demoData.ts  Au démarrage : recharge la base de démo et la session depuis AsyncStorage
  src/lib/polyfills/   Ce qui manque à Hermes (URL, crypto.randomUUID, EventTarget… pour MSW)
  src/providers/       AppProviders : QueryClient (TanStack Query) + ApiClient
  src/features/splash/ Démarrage : useAppReady (polices + données), SplashGate, AnimatedSplash (Reanimated)
  app/(tabs)/evenements.tsx L'onglet Événements : « Mes événements » (avec la barre d'onglets)
  app/evenements/      Les écrans d'un événement, PAR-DESSUS les onglets (sans la barre) : nouveau, [eventId]/index,
                       modifier, ajouter, devis ; mêmes adresses que le site ; connexion exigée (_layout)
  src/features/events/ Planificateur (repris du site) : EventsListScreen, EventFormScreen (+ flow/ : une étape par fichier),
                       EventDetailScreen (+ detail/ : bandeau, onglets, jauge), AddProviderScreen, RequestQuotesScreen, AddToEventButton (fiche),
                       eventDisplay (icônes, photos, statuts), EventChrome (en-tête, barre d'actions)
  src/components/      ConfirmModal (confirmation centrée), Toaster + src/stores/toasts.ts (toasts avec action)
  src/components/AppBottomSheet.tsx Le panneau du bas réutilisable (@gorhom/bottom-sheet : fond, poignée, glissement,
                       en-tête dans la poignée, sous-titre, défilement, pied fixe, `fitContent`, retour Android ;
                       ouvert par une ref). Providers dans app/_layout.tsx. Le pattern de toute l'app
  src/features/favorites/ Onglet Favoris : FavoritesScreen (grille de ProviderMiniCard, filtres par catégorie, actions),
                       useFavoriteProviders + favoritesView ; FavoriteButton (le cœur des cartes). État : stores/favorites.ts
  src/features/search/ Recherche (M7), premier onglet et écran d'ouverture. Deux états (searchState.ts) :
                       « home » = SearchHome (carrousel FeaturedCarousel « À la une » + catégories, ancien Accueil,
                       puis les rangées façon Airbnb : homeSections + ProviderRow + ProviderMiniCard, et HowItWorks) ;
                       « results » = CategoryBar + SearchResultCard. Commun : SearchPill, SearchWizard (Quoi/Où/Quand/
                       Invités), FiltersSheet + BudgetSlider, useSearchFilters (filtres ↔ adresse, `vue=resultats`)
                       Filtres : SearchFiltersSheet (+ FilterViews, filterDraft), bouton seulement en mode résultats
  src/features/favorites/ FavoriteButton (le cœur des cartes) ; favoris dans src/stores/favorites.ts (téléphone)
  src/features/provider-profile/ Profil prestataire (M8) : ProviderProfileScreen, ProfileGallery (+ visionneuse), preview/ (la page vue par son prestataire : PreviewBadge, CompletionTip, SharePageSheet),
                       onglets (ProfileTabs), ReportSheet, profileText (prix d'une formule, invités, annulation…)
  src/features/messaging/ Messagerie (M10) : ConversationsScreen, ConversationScreen (fil + devis), MessageBubble,
                       MessageComposer, QuoteCard, requestStatus (badge d'une demande) ; liste refondue (28/11) :
                       useConversationList (conversations + demandes + catégories), conversationList (pastilles,
                       recherche, compteurs, sans écran), list/ (MessagesHeader, MessagesFilters, ConversationItem,
                       ConversationSkeleton, MessagesEmptyState ; prestataire : ProMessagesHeader,
                       ProMessagesFilters), thread/ (en-tête, bandeau d'état et menu du fil), useConversationAction
  src/features/requests/ Mes demandes (M10) : RequestsScreen (3 onglets), RequestDetailScreen (annuler, poser une question)
  src/features/bookings/ Devis et réservations (M11) : QuoteActions (accepter / refuser + panneau du bas), BookingPanel
                       (ma réservation, annulation), BookingsScreen (/reservations), bookingStatus
  src/features/reviews/ Laisser un avis (M12a) : LeaveReviewScreen (/avis/[id])
  src/features/account/ Compte (M12b) : AccountScreen, AccountInfoScreen (/mon-compte/informations, suppression),
                       NotificationsScreen (/mon-compte/notifications), useSaveAccount ; refonte (28/11) :
                       AccountParts (profil, encart, groupes et lignes), PreferenceSheet (panneau de réglages
                       réutilisable), AccountSheets (Apparence, Langue, Informations légales, sur AppBottomSheet) ;
                       PasswordScreen (/mon-compte/mot-de-passe, 30/11) ; photo de profil dans AccountInfoScreen
                       (src/lib/pickAvatar.ts : expo-image-picker + expo-image-manipulator, 02/12) ; useLeaveGuard
                       (alerte avant de quitter un écran modifié, sur usePreventRemove, 02/12)
  src/features/pro/    Mode prestataire (M13 à M15) : ProTabsLayout (barre brune, app/pro/(tabs)/), ProOnly (garde),
                       DashboardScreen (/pro), ProRequestDetailScreen (/pro/demande/[id], disponibilité),
                       request-detail/ (détail : RequestHero, RequestTiles, RequestSteps, DeclineRequestSheet), bookings/ (/pro/reservations), QuoteFormScreen (/pro/devis/[id]), agenda/ (/pro/agenda : AgendaCalendar, AgendaDayDetail, MaxPerDaySheet), ProProfileScreen
                       (/pro/profil), ReceivedReviewsScreen (/pro/avis), clientName, useSwitchMode, requestUrgency.
                       profile-edit/ (M15c) : EditProfileSectionScreen (/pro/modifier/[section]), OfferingsScreen
                       (/pro/formules), OfferingFormScreen (/pro/formules/[id]), SectionForm, formErrors, profileEdit
                       Les listes Demandes et Messages, et la conversation, sont celles du client avec `side="provider"`
  src/features/quote-request/ Demande de devis en 3 étapes (M9) : QuoteRequestScreen, QuoteSteps, quoteSummary
  src/features/providers/ ProviderCard (carte prestataire), priceLabel, profileHref (adresse d'un profil)
  src/components/Calendar.tsx Calendrier d'un mois : pour choisir un jour (recherche) ou lire des dispos (profil)
  src/components/FullScreenModal.tsx Fenêtre plein écran (Modal) qui respecte l'encoche : à utiliser pour tout plein écran
  src/components/BottomSheet.tsx Le même panneau (AppBottomSheet), ouvert par `visible` au lieu d'une ref
  src/components/SheetAwareTextInput.tsx Le champ de texte à utiliser dans un panneau ; sheetFooter.ts : le contenu de son pied
  src/components/StarRatingInput.tsx Choisir une note de 1 à 5 étoiles (grandes ou petites)
  src/components/Checkbox.tsx Case à cocher avec son texte (conditions d'inscription, d'un devis…)
  src/lib/dates.ts     Dates des calendriers (isoDay, longDay, monthGrid, monthRange…)
  src/components/QueryState.tsx Chargement → erreur (« Réessayer ») → contenu
  src/features/auth/   Connexion simulée : écrans, SignInRequired (garde), authFlowStore (où revenir), useFinishAuth
  src/features/navigation/ Barre d'onglets en verre rétractable (GlassTabBar, tabBarStore, useCollapseOnScroll), non-lus ;
                         un écran peut la cacher (useHideTabBar : mode sélection de Messages) ;
                       libellés sous les icônes, en fondu sur la valeur `progress` de la rétractation
  src/test/            Outils de test : demoApi (client branché sur une base de démo), faux Reanimated
                       (branché par moduleNameMapper dans jest.config.js, voir reanimatedJest*.js)
  src/stores/          Session, favoris… (Zustand + AsyncStorage)
  src/theme/           Thème clair / sombre : palette, ThemeRoot (variables CSS), useThemeColors, themeStore
  src/i18n/            Traduction (i18next) : init (langue du téléphone), useLanguage, useErrorText, useCategoryName ;
                       les textes eux-mêmes sont dans packages/common/src/i18n/ (fr.ts, en.ts ; valeurs.ts =
                       noms des valeurs codées, partagés avec le site via utils/labels.ts)
  tailwind.config.js   NativeWind : preset partagé @afro/config/tailwind/preset.cjs (couleurs du site)
  global.css           Point d'entrée de NativeWind (importé dans app/_layout.tsx)
  app.json             Nom, icône, identifiants de l'app (Expo)
  metro.config.js      Le bundler d'Expo, réglé pour le monorepo et un seul React
  jest.config.js       Tests (jest-expo)
```

- Raccourci d'import `@/…` = `src/…` (dans `tsconfig.json` et `jest.config.js`).
- L'app importe `@afro/common` comme le site, avec les mêmes hooks de données (`useCategories`…).
- Données (lot M3) : écran → hook TanStack Query de `common` → `apiClient` (`createHttpApiClient`) →
  `mockFetch` → handlers MSW → `mockDb` (sauvegardée dans AsyncStorage). Pas de Service Worker sur téléphone :
  `mockFetch` appelle les handlers directement avec `getResponse` de MSW. Avec le vrai back-end, seul ce `fetch`
  disparaîtra.
- Attention : `src/app/` est interdit (Expo Router le prendrait pour le dossier des routes) ; les fournisseurs
  React vont dans `src/providers/`.
- Styles : NativeWind (`className`). Les couleurs viennent de `packages/config/tailwind/tokens.json` via
  `palette.cjs` (thèmes clair et sombre) et `preset.cjs` (chaque couleur lit une variable CSS posée par `ThemeRoot`) ; le site lit les mêmes valeurs dans `theme.css` (un test vérifie qu'elles sont identiques).
- Connexion (lot M5) : formulaires React Hook Form + schémas Zod de `common` ; à la fin, `useFinishAuth` range la
  session (et vide le cache), ferme la pile d'écrans de connexion et revient à l'onglet retenu par `authFlowStore`.
  Les onglets protégés s'enveloppent dans `<SignInRequired>` (panneau « Connecte-toi » au lieu d'une redirection).
- Écran de travail `/catalogue` : tous les composants, pour relire le design sur téléphone.
