# Conventions

## Langue

- **Code** (noms de variables, types, champs, routes) : **anglais**.
- **Commentaires, messages d'erreur, textes affichés, noms de tests, commits, PR, docs** : **français**.
- Les messages d'erreur des schémas et des règles sont prêts à être affichés et tutoient l'utilisateur
  (« Choisis la date de l'événement »).
- **App mobile, depuis M6b** : aucun texte affiché écrit en dur dans un écran. On ajoute la clé dans
  `packages/common/src/i18n/fr.ts` **et** `en.ts`, puis `t('section.cle')`. Un nouveau message d'erreur d'un schéma
  va aussi dans `fr.errors` (sinon il s'affiche en français). Le site n'est pas encore traduit.
- **Un texte commun au site et à l'app s'écrit une seule fois**, dans `packages/common` (chantier « textes
  mutualisés », depuis le 11/12/2026). Les noms des valeurs codées (types d'événement, budgets, statuts, langues,
  motifs de signalement…) sont dans `packages/common/src/i18n/valeurs.ts` (`valeursFr`, `valeursEn`) : l'app les lit
  via `t('eventTypes.wedding')` (fr.ts / en.ts y renvoient), le site via `EVENT_TYPE_LABELS` (`utils/labels.ts`).
  Ne recopie jamais un de ces textes dans un écran : ajoute la valeur dans `valeurs.ts` (dans les deux langues).

## Données

- **Montants en centimes d'euro, entiers** (`90000` = 900 €). Affichage avec `formatPrice`.
- **Jour** = chaîne ISO `AAAA-MM-JJ` ; **date-heure** = ISO complet en UTC. Calculs avec `utils/dates.ts` (en UTC).
- **Afficher une date sur le site** : toujours par `apps/web/src/lib/dates.ts` (un jour en UTC, un instant à l'heure de
  Paris), jamais un `Intl.DateTimeFormat` recopié dans un composant.
- Les règles ne lisent jamais l'horloge : on leur passe `today` ou `now`. La base mockée a `db.now()`.
- Les identifiants du seed sont lisibles (`prov-saveurs-de-dakar`, `user-aissatou`, `qr-3`).
- Les types sont **déduits** des schémas Zod, jamais dupliqués.
- Les schémas d'entité n'ont pas de `.refine` (pour pouvoir utiliser `.omit`, `.extend`) ;
  les vérifications croisées vont dans les schémas de formulaire ou dans `rules/`.
- Une règle qui autorise/refuse renvoie un `RuleResult` : `{ allowed: true }` ou
  `{ allowed: false, reason: 'code_stable', message: 'Phrase à afficher' }`.

- **Comptes de démo : jamais en production** (règle de Mouss, 11/12/2026). Les raccourcis de connexion démo sont
  cachés automatiquement quand Vercel construit la prod (`VERCEL_ENV=production`, voir
  `apps/web/src/lib/demoAccountsBuild.ts`). Ne jamais contourner ce calcul ni retirer son test
  (`envProduction.test.ts`) ; tout nouvel accès « démo » (bouton, lien, écran) passe par `showsDemoAccounts()`.

## Tests (exigés par Mouss)

- **Unitaires** (Vitest) pour chaque règle et chaque schéma de formulaire non trivial, avec les cas limites.
- **Fonctionnels** (Vitest + Testing Library + MSW) pour chaque écran : chargement, vide, erreur, interaction.
- **Vitest du site en `isolate: false`** (ménage R6, 20/12/2026) : les fichiers de test partagent leurs modules et
  leur processus (suite ≈ 40 s au lieu de 110 s). Donc : tout état global (store, variable `VITE_…`, faux serveur)
  est remis à zéro dans le `afterEach` de `src/test/setup.ts` (y ajouter tout nouveau store) ; **pas de `vi.mock`**
  dans un fichier de test (un module déjà chargé ne serait pas remplacé) : exposer une méthode d'objet et la
  remplacer avec `vi.spyOn` (exemple : `pageExit.leave`, `src/lib/leavePage.ts`) ; les animations de Motion sont
  coupées dans les tests (`MotionGlobalConfig.skipAnimations`). Pour vérifier qu'un test ne dépend pas de l'ordre :
  `npx vitest run --sequence.shuffle.files`.
- **Playwright** pour les parcours clés (les 8 parcours de l'étape 3), en `desktop` et `mobile`.
- **Mobile** : Jest + jest-expo + Testing Library React Native (Vitest ne fait pas tourner React Native).
  Reanimated est remplacé par notre faux (`src/test/reanimatedMock.tsx`) via `moduleNameMapper` : ne pas le
  re-mocker dans un test (`expo-router/testing-library` le casserait).
  Même règle que le web : unitaires et fonctionnels pour chaque écran. `render` est asynchrone : `await render(...)`.
- **Hermes** (le moteur JavaScript de l'app) n'a pas tout `Intl` : pas de `Intl.RelativeTimeFormat` (ni `ListFormat`,
  `Segmenter`…). Jest tourne sous Node, qui les a : les tests ne voient pas le problème, l'app plante au lancement.
  Dans `@afro/common`, n'utiliser que `Intl.DateTimeFormat` et `Intl.NumberFormat` ; jamais d'autre `Intl` créé en
  haut d'un fichier (il casse tout ce qui importe `@afro/common`). Exemple : `formatTimeAgo` (27/11/2026).
- **@gorhom/bottom-sheet** (panneaux du bas) : **un seul panneau dans toute l'app** (demande de Mouss, 23/12/2026),
  celui de « Langue » : `components/AppBottomSheet` (ouvert par une ref) ou `components/BottomSheet` (le même, ouvert par
  `visible`). Jamais de `Modal` pour un panneau du bas. Sous Jest, un faux
  (`src/test/bottomSheetMock.tsx`) ouvre et ferme vraiment le panneau. Un composant rendu seul qui lit les zones sûres
  a besoin d'un `SafeAreaProvider` dans son test.
  **Quand l'utiliser** (pattern Wenzee, voir [`docs/mobile-bottom-sheet-audit.md`](../docs/mobile-bottom-sheet-audit.md)) :
  choix ou action courte sans quitter l'écran → panneau ; parcours en étapes ou formulaire long → écran dédié ;
  confirmation destructive → `ConfirmModal`. `fitContent` pour les choix courts. Confirmation **dans** le panneau
  (les toasts passent dessous) ; `dismiss()` avant de naviguer ; pour un champ, `Input` (il devient
  `BottomSheetTextInput` tout seul dans un panneau).
- Les tests sont à côté du fichier testé (`foo.ts` → `foo.test.ts`).
- La CI est plus lente que nos postes : `findBy…` attend jusqu'à 5 s (`configure` dans `apps/web/src/test/setup.ts`)
  et un test web peut durer 20 s (`testTimeout`). N'ajoute pas de `timeout` au cas par cas.
- Les pages `lazy` du routeur sont **préchargées avant les tests** de chaque fichier (`apps/web/src/test/preloadRoutes.ts`,
  appelé dans `setup.ts`) : sur la CI, compiler une page à la volée au moment d'une navigation dépassait parfois les
  5 s d'attente (le test voyait encore la page d'avant). Le vrai chargement à la demande est couvert par Playwright.
- Le seed a ses propres tests de cohérence (`mocks/seed/buildSeed.test.ts`) : si tu modifies le seed, ils doivent rester verts.
- **« Aujourd'hui » dans un test web** : le seed date en UTC (`day(0)`), l'écran lit le jour à Paris (`todayInParis`).
  Un test qui dépend du jour (« En cours », « dans N jours ») appelle `pinClockAtNoonUtc()` en haut de son
  `describe` (`apps/web/src/test/noonClock.ts`) : `Date` figée à midi UTC, seed reconstruit ; sinon il échoue entre
  minuit à Paris et minuit UTC. En Playwright, ne vérifier que des nombres indépendants de l'heure.

## Style

- Prettier + ESLint partagés (`packages/config`). Variables/paramètres non utilisés : préfixe `_`.
- TypeScript strict avec `noUncheckedIndexedAccess`.
- Composants UI : shadcn/ui d'abord, composants maison ensuite. Animations Motion en respectant `prefers-reduced-motion`.
- Web organisé **par fonctionnalité** (`features/search`, `features/quote-requests`…).

## Git et PR

### Branches (règle de Mouss, 26/11/2026)

- **`main` = la production** : c'est ce que Vercel met en ligne sur le site public. On n'y pousse jamais directement.
- **`dev` = la branche de développement** : tout le travail part de `dev`.
- Chaque lot ou sujet : une branche créée **depuis `dev`** (`git checkout -B <ma-branche> origin/dev`), et une PR
  **qui cible `dev`** (jamais `main`).
- **`dev` ne va dans `main` que quand Mouss le demande** (une PR `dev` → `main`, « mise en production »).
  Cette PR se fusionne avec **« Create a merge commit »**, jamais « Squash and merge » : un squash recrée
  les commits sous un autre identifiant, `main` et `dev` divergent et la PR suivante repart avec tout l'historique.
  Si ça arrive, on ramène `main` dans `dev` (PR `main` → `dev`, sans changement de contenu).
- Après la fusion d'une PR dans `dev`, la branche suivante repart de `origin/dev` à jour.
- La CI tourne sur chaque PR et sur chaque push dans `main` et `dev`.
- **Une branche fusionnée est supprimée** (règle de Mouss, 26/11/2026) : dès qu'une PR est fusionnée, sa branche
  disparaît du dépôt distant. Il ne reste en permanence que `main` et `dev`. Claude n'a pas le droit de supprimer
  une branche distante (GitHub refuse, erreur 403) : la suppression passe par l'option GitHub « Automatically delete
  head branches » (Settings → General) ou par Mouss (onglet Branches, corbeille). Côté agent, la PR suivante repart
  de `origin/dev` à jour, même si elle réutilise le même nom de branche.

- **Une PR par lot** (ou par sujet si le lot est gros), commits en français, au format `feat(common): …`, `fix(web): …`, `docs(agents): …`.
- La CI doit être verte : format, code mort (`pnpm knip`), lint, types, tests, build, Playwright.
  Knip signale un fichier, un `export` ou une dépendance que rien n'utilise : on le retire (ou on retire le mot
  `export` s'il ne sert que dans son fichier). Config : `knip.json` ; `components/ui/` (shadcn) et `apps/mobile` sont ignorés.
- Chaque PR met à jour `agents/avancement.md` (et les autres fiches si besoin).
- Une PR qui change quelque chose de visible (site ou app) ajoute un changeset : `pnpm changeset` (voir
  `commandes.md`, « Versions et releases »). Avant chaque mise en production, une PR « version » lance
  `pnpm release:version`.
- Une décision reportée ou une question qui pourrait avoir un impact plus tard va dans `agents/questions-ouvertes.md` (choix actuel, impact, échéance), à mettre à jour dans la même PR.
- On ne fusionne pas soi-même : Mouss relit et fusionne.

## Design (tokens Wenzee)

- N'utilise que les couleurs du thème : `primary` (terre intense, actions et liens), `foreground`, `muted`/`muted-foreground` (texte secondaire #6B4A36), `secondary` (sable), `accent` (soleil, **fond uniquement**, avec `accent-foreground`), `ochre` (étoiles, filets, focus, **jamais en texte**), `clay` (décor seulement), `success`/`warning`/`destructive` et leurs variantes `-muted`, `sidebar-*` pour le menu pro.
- Survols et éléments actifs de menu : `bg-muted`, pas `bg-accent` (le soleil est réservé aux pastilles).
- Tout le site est en **Nunito** (la police du logo, choix de Mouss du 27/11/2026). Titres h1–h3 avec `font-display`
  (appliqué par défaut, aussi en Nunito) : la hiérarchie se fait par la taille et la graisse, pas par une 2e police.
- Rayons : `rounded-md` (10 px) boutons et champs, `rounded-xl` (16 px) cartes, `rounded-full` pastilles.
- Logo : toujours le composant `Logo` (`components/Logo.tsx`), jamais un nom écrit à la main ; sur photo ou fond sombre, `variant="light"`.
- En-tête et pied de page : une seule navbar (`components/layout/Navbar.tsx`) et un seul pied de page
  (`components/layout/SiteFooter.tsx`) pour tout le site ; ne pas en recréer pour une page.
- **Téléphone, côté client et visiteur : pas de navbar, nulle part** (demande de Mouss, 10/12/2026), comme l'app :
  la barre d'onglets du bas, ou l'en-tête de la page. Une page sans onglets doit avoir son en-tête :
  `MobilePageHeader` (visuel sous l'en-tête) ou `usePhonePageHeader` (page simple : en-tête + place réservée +
  titre au centre ; retirer alors le lien « Retour » de la page sur téléphone). Sinon, `Navbar` pose l'en-tête de
  secours `PhoneFallbackHeader` (« Retour » seul : chargement, erreur, « introuvable »). **Espace pro (`/pro`)
  aussi** depuis le 15/12/2026, avec les onglets du mode pro (`MobileTabBar side="provider"`, `PRO_TABS`) ; un
  prestataire hors de `/pro` et l'admin gardent leur navbar.
- **Page racine d'un onglet = `useTabRootHeader`** (`components/layout/useTabRootHeader.tsx`, 11/12/2026 : Favoris,
  Mes événements, Messages, Profil) ; **page de détail = `usePhonePageHeader` ou `MobilePageHeader`**. `useTabRootHeader({ title,
actions? })` renvoie `{ header, titleRef }` : `titleRef` sur le grand titre, rien de réservé en haut. La barre
  (`MobilePageHeader` sans `onBack`, `revealOnScroll`) est invisible, `aria-hidden`, `inert` et sans clic en haut de
  la page ; elle apparaît en fondu, fond plein, quand le titre passe sous elle **et** que la page a défilé, sans
  Retour (la barre d'onglets sert à naviguer). `registers={false}` : elle ne masque pas de navbar (ces pages n'en ont
  pas sur téléphone, espace pro compris) ; l'en-tête de secours n'apparaît pas (il y a des onglets).
  Actions à droite : `MobileHeaderButton`, ou un `Link` avec `MOBILE_HEADER_BUTTON_CLASS` pour une navigation.
- **Carte cliquable avec des actions** (« Mes événements », 11/12/2026) : un lien « étiré » sur le titre (`after:absolute
after:inset-0`) couvre toute la carte ; les boutons (⋮) et autres liens passent au-dessus (`relative z-10`). Jamais
  un bouton dans un lien. Pas de soulèvement au survol (`hover:-translate-y`) : la carte bouge sous la souris et
  oscille au bord.
- **Supprimer un événement** : `DeleteEventDialog` (`features/events/components/`), partagé par le détail et la
  liste (confirmation `ConfirmDialog`, puis « Annuler » dans le message pour restaurer).
- **Page plein écran sur téléphone = `MobilePageHeader`** (`components/layout/MobilePageHeader.tsx`, 10/12/2026) :
  Retour à gauche, titre au centre quand le h1 sort de l'écran (`useInView` du h1 avec
  `-${MOBILE_PAGE_HEADER_HEIGHT}px 0px 0px 0px`), actions à droite en `MobileHeaderButton`. Il masque la navbar
  lui-même (`useHidePhoneNavbar`) et n'est rendu qu'une fois la page chargée (chargement, erreur et 404 gardent la
  navbar). **Ne pas recopier l'en-tête** : fiche prestataire (`ProviderMobileHeader`, une fine couche) et « Mon
  événement » l'utilisent. Le visuel du haut passe dessous (marges de la page annulées, contenu décalé de 64 px +
  zone de sécurité) ; une barre collante se pose à `top-[calc(64px+env(safe-area-inset-top))]`. Une seule
  commande par action : pas de second bouton retour ou « ⋮ » dans la page sur téléphone. Les SVG de la marque (versions claire, noire, blanche, icône) sont dans `/mnt/project-files/marque-wenzee/`.
- Piège du `Button` shadcn : avec une icône dedans, `has-[>svg]:px-3` écrase les marges passées en `className`.
  Pour élargir un bouton avec icône, ajouter aussi `has-[>svg]:px-…`.
- Piège des marges responsives : un raccourci `lg:p-8` réécrit les 4 marges et efface un `md:pl-…` plus spécifique ;
  préférer des côtés explicites, ou une plage (`lg:max-[1399px]:pl-8`). Les points de rupture arbitraires
  (`min-[1400px]:`) ne passent pas toujours après `sm:`/`lg:` dans la feuille générée.
- **Mobile** : mêmes noms de classes que le site grâce au preset (`bg-cta`, `text-muted-foreground`…). Polices (toutes en Nunito) :
  `font-sans`, `font-sans-medium`, `font-sans-semibold`, `font-sans-bold`, `font-display`. Composants de base dans
  `apps/mobile/src/components/ui/` ; on n'ajoute pas de couleur en dur (sauf les icônes lucide, qui prennent un code hexa).
- Images de la maquette (catégories, états vides, bannière) : `/mnt/project-files/maquette/assets/`.

## Validation visuelle (tout développement visuel)

Demandée par Mouss le 25/11/2026, pour le hero puis pour **tous** les écrans : **coder → capturer → comparer → corriger →
recapturer**.

1. Analyser la maquette avant de coder (dimensions, positions, cadrages) ; elle est la référence, sans ajout personnel.
2. Capturer le rendu réel avec Playwright **à la résolution exacte de la maquette** (et en tablette / mobile).
3. Lister les écarts par priorité ; chaque correction répond à un écart identifié.
4. **3 cycles maximum** (première intégration comprise) ; les écarts restants sont documentés, pas cachés.
5. Documenter dans `docs/<sujet>-validation.md` (mesures, écarts, corrections), sans y insérer les images.
   Exemple : [`docs/hero-integration-validation.md`](../docs/hero-integration-validation.md).
6. **Captures d'écran : jamais commitées** (règle de Mouss, 25/11/2026). Elles servent pendant le travail
   (par ex. dans `docs/screenshots/<sujet>/`) et pour les montrer à Mouss, puis **elles sont supprimées à la fin,
   avant chaque PR**. Avant de commiter, vérifier : `git status --short` ne doit lister aucun `.png`, `.jpg` ou `.webp`
   de capture, et `docs/screenshots/` ne doit plus exister.
