# Avancement

Dernière mise à jour : 11/12/2026 (refonte de « Mes événements », PR B : la page du site, filtres, recherche, nouvelle carte) ; 11/12/2026 (refonte de « Mes événements », PR A : période d'un événement et budget dans le résumé) ; 11/12/2026 (téléphone : barre qui apparaît au défilement sur Favoris, Mes événements, Messages et Profil, `useTabRootHeader`) ; 10/12/2026 (site sur téléphone : plus de navbar côté client et visiteur) ; 10/12/2026 (« Ajouter un prestataire » passe par la vraie recherche, « pour un événement » ; page `/ajouter` supprimée) ; 10/12/2026 (« Mon événement » sur téléphone : en-tête de page réutilisable `MobilePageHeader`) ; 10/12/2026 (refonte Événements, PR 3 : page « Mon événement » du site, jauge du budget en SVG) ; 10/12/2026 (refonte Événements, PR 2 : parcours de création en 5 étapes sur le site) ; 10/12/2026 (refonte Événements, PR 1 : budget exact et prestations souhaitées, modèle et base) ; 10/12/2026 (messagerie : mode sélection, PR 3 app mobile) ; 10/12/2026 (messagerie : mode sélection, PR 2 site) ; 10/12/2026 (messagerie : actions sur plusieurs conversations, PR 1 serveur) ; 10/12/2026 (messagerie du site sur téléphone, façon app) ; 10/12/2026 (« Mon compte » du site sur téléphone, façon app) ; 10/12/2026 (barre d'onglets en verre lisible sur photo et texte foncé, site et app) ; 10/12/2026 (onglet « Connexion » quand on est déconnecté, site et app ; Événements et Messages du site : « Connecte-toi » sur place) ; 09/12/2026 (V2-1a, PR B : comptes séparés sur le site, plus de passage d'un côté à l'autre) ; 09/12/2026 (V2-1a, PR A : comptes séparés client / prestataire, modèle et serveur) ; 09/12/2026 (site sur téléphone : panneau des filtres en bas de l'écran comme l'app, avec brouillon) ; 09/12/2026 (filtres enrichis, PR 1 : sections repliables, budget à deux poignées avec histogramme, étoiles, filtres rapides et actifs, site et app) ; 08/12/2026 (site : menu Hamburger connecté réorganisé, « Se déconnecter » en rouge) ; 07/12/2026 (site : l'avatar à côté du Hamburger mène directement au profil ; V2 : fiche prestataire sur téléphone, en-tête et pied fixes comme l'app ; site : menu Hamburger connecté, « Se déconnecter » remplace « Mon espace », « Notre mission » retirée ; app mobile et site sur téléphone : barre de recherche compacte façon Airbnb pendant une recherche) ; 06/12/2026 (V2 : modal « Se connecter ou s'inscrire », questions n° 68 à 71 ; V2 : accueil en feed de découverte façon Pinterest, question n° 48 tranchée ; V2 : barre d'onglets du site identique à l'app, valeurs partagées dans `@afro/common` ; V2 : menu Hamburger des visiteurs, plus de barre en haut sur téléphone ; V2 : nouvelle navbar du site, barre blanche + onglets du bas sur téléphone ; à faire : traduction anglaise du site, question n° 65 ; numéros de version avec Changesets ; piste V2 / V3 des événements culturels, question n° 60 ; vision V2 : site façon app, invités, checklist, budget, lien d'invitation, comptes client / prestataire séparés) ; 04/12/2026 (tests Supabase : attente des modèles d'emails ; vérification du site avant les tests par d'autres personnes) ; 03/12/2026 (droits de l'API sur staging ; workflow « Base staging » par le pooler IPv4) ; 02/12/2026 (app mobile : Expo 58.1.1 ; app mobile : report de « Mon compte », notifications regroupées et alerte avant de quitter ; back-end : S1, socle Supabase local ; stratégie Supabase validée, plan S0 → S12 ; app mobile : report de « Mon compte », photo de profil ; site : vraie page Favoris, qui remplace « Offres & Deals » dans la navbar ; « Contactez-nous » retiré du pied de page) ; 30/11/2026 (app mobile : report de « Mon compte », ville, « Membre depuis » et mot de passe) ; 29/11/2026 (app mobile : avertissement Metro « ImageBackground is deprecated » supprimé ; app mobile : grille illustrée des catégories ; question ouverte n° 41 sur les librairies de calendrier ; site : refonte de « Mon compte » ; app mobile : header dynamique et panneau de date des événements ; app mobile : suppression d'un événement et pied du chat corrigés ; app mobile : refonte de « Mon compte » et icône calendrier pour Événements ; app mobile : refonte de la liste des Messages ; app mobile : écran Favoris ; app mobile : « Ajouter à un événement » en bottom sheet + audit ; app mobile : header dynamique des fiches prestataires ; app mobile : filtres de recherche en bottom sheet) ; 28/11/2026 (app mobile : planificateur d'événements ; typo arrondie Nunito sur le site et l'app ; Recherche mobile enrichie façon Airbnb ; barre d'onglets mobile : libellés et icône Événements ; app mobile : la Recherche devient l'écran principal ; planificateur d'événements ; refonte du back-office admin ; refonte du tableau de bord client ; connexion, inscription et mot de passe oublié, #67 ; fiche prestataire, #64).

## Refonte de « Mes événements », PR B : la page du site (11/12/2026)

Branche `feat/web-mes-evenements`, après #149. Maquettes « 0. Mes événements » et « 5. Mes événements
(ordinateur) ». L'app ne change pas (report M-15 dans `reports-mobile.md`).

- **En-tête** : téléphone, le titre à gauche (sans Retour), une loupe et un « + » orange (`/evenements/nouveau`) à
  droite. La loupe reprend l'animation de Messages : elle tourne en croix (« Fermer la recherche ») et le champ se
  déplie sous le titre en glissant depuis elle ; la refermer efface la recherche. Ordinateur : recherche toujours
  visible (320 px) et bouton « Créer un événement ». La barre révélée au défilement (`useTabRootHeader`) garde
  le « + », maintenant toujours présent (même sans événement).
- **Puces** Tous / À venir / En cours / Passés (`role="tablist"`, flèches du clavier), avec leur nombre, recherche
  comprise ; filtre dans l'adresse (`?filtre=a-venir|en-cours|passes`, `replace`), gardé au retour du détail.
  Recherche sur le nom et la ville, sans accents ni majuscules. Ordre : en cours, à venir (le plus proche
  d'abord), passés (le plus récent d'abord). Logique pure dans `features/events/lib/eventList.ts`.
- **Carte** (`EventCard` réécrite) : photo à gauche sur téléphone (atténuée si passé), en haut sur ordinateur
  (grille 2 puis 3 colonnes) ; pastille de période (À venir orange, En cours vert, Passé gris) ; date + « dans N
  jours » ; ville ; invités ; menu ⋮ (« Options de l'événement » : Modifier, Supprimer ; pas de Dupliquer, faute
  d'API). Budget : barre `role="progressbar"` (« Budget : 5 400 € / 15 000 € », %), orange, verte à 100 %, rouge
  « Dépassé » au-delà ; sans budget, « Ajouter un budget » (étape Budget) ; passé, « Budget final : X € » s'il y a
  un engagement. Lien étiré sur le titre : toute la carte mène au détail, le ⋮ passe au-dessus.
- **`budgetPercent(total, committed)`** (`@afro/common`, `rules/event.ts`) : le % de `computeEventBudget`, sorti
  pour que la carte n'ait pas de deuxième formule.
- **Suppression** : `DeleteEventDialog` partagé par le détail et la liste. `ConfirmDialog` (la convention du
  site : focus sur « Annuler ») plutôt qu'un AlertDialog, absent des composants. Depuis la liste, on y reste.
- **États** : chargement, erreur et vide inchangés (sans loupe ni puces quand il n'y a rien) ; nouveau « Aucun
  événement trouvé » avec « Effacer la recherche » (recherche et filtre remis à zéro).
- **Données de démo** : « Soirée entre amies » (aujourd'hui) et « Les 60 ans de maman » (il y a 10 jours, lié à
  la réservation terminée de Douceurs Créoles : « Budget final : 150 € ») ; `supabase/seed.sql` régénéré.
- **Tests** : `eventList.test.ts` (filtres, nombres, recherche, tri, budget), `EventCard.test.tsx` (barre orange /
  verte / dépassée / absente, menu), `EventsPages.test.tsx` (liste, filtres dans l'adresse, recherche, vide,
  suppression par ⋮), `EventsPagePhone.test.tsx` (loupe, « + »), `budgetPercent` ; Playwright
  `events-list.spec.ts` (téléphone 390 et ordinateur : filtre, recherche, ouverture, suppression par ⋮, grille,
  pas de débordement). `pinClockAtNoonUtc` (`src/test/noonClock.ts`) : voir `conventions.md`.

## Refonte de « Mes événements », PR A : période et budget dans le résumé (11/12/2026)

Données seulement (`packages/common`) ; la page du site viendra dans la PR B, après la fusion de celle-ci. L'app
ne change pas (le champ ajouté est simplement ignoré).

- **`eventPeriod(date, today)`** (`rules/event.ts`) : `upcoming`, `ongoing` (le jour même) ou `past` ;
  `eventPeriodSchema` / `EventPeriod`, libellés `EVENT_PERIOD_LABELS` (« À venir », « En cours », « Passé »).
  `computeEventStatus` ne change pas (l'app s'en sert).
- **`EventSummary.budget`** : `{ total, committed }` en centimes, calculé par `summarizeEventBudget`, qui appelle
  `computeEventBudget` (pas de deuxième formule) ; `computeEventBudget` accepte maintenant tout objet avec le budget
  exact et le dernier devis de chaque prestataire (`EventBudgetInput`). Rempli par le faux serveur (`toSummary`,
  qui partage `latestQuoteOf` avec le détail) et par l'adaptateur Supabase (`toDetails`, liste comprise). La vue
  `my_events` porte déjà le dernier devis : **pas de migration**. Le détail (`EventDetails` étend le résumé) a aussi
  le champ. Budget exact privé : il n'est que dans les événements du client (`my_events`, ses propres lignes).
- **Tests** : `event.test.ts` (veille, jour J, lendemain, changement de mois et d'année, indépendance du statut),
  `eventBudget.test.ts` (`summarizeEventBudget`), `events.test.ts` (budget du mariage du seed), contrat
  `events.contract.ts` (liste vide, budget exact dans la liste, devis reçu non engagé, devis accepté dans
  `committed` de la liste). Le contrat Supabase tourne en CI (pas de Docker sur le poste).

## Téléphone : barre des pages racines d'onglet, révélée au défilement (11/12/2026)

Branche `feat/web-entete-onglets-telephone`, après #145. Sous 768 px seulement ; ordinateur et tablette inchangés ;
`apps/mobile` ne bouge pas (report M-14).

- **`MobilePageHeader`** : `onBack` facultatif (sans lui, une place vide de 44 px garde le titre centré) ; nouvelle
  prop `revealOnScroll` : toute la barre est invisible en haut (`opacity-0`, `pointer-events-none`, `aria-hidden`,
  `inert`) et apparaît en fondu de 250 ms (aucun sous `prefers-reduced-motion`), fond plein, quand `showTitle` est
  vrai. Sans cette prop, rien ne change.
- **`useTabRootHeader({ title, actions?, enabled? })`** (`components/layout/`) : `{ header, titleRef }`, sur le modèle
  de `usePhonePageHeader`, sans place réservée ; `useInView` retire 64 px (`rootMargin`). Titre affiché seulement
  si la page a défilé (`useScrolledPast(0)`) : « Mes événements » commence à moins de 64 px du haut, la barre
  s'affichait sinon dès l'arrivée (vu en Playwright). `registers={false}` (voir `conventions.md`).
- **Pages** : Favoris (« Favoris »), Mes événements (« Mes événements » + « + » vers `/evenements/nouveau`, seulement
  quand la page a son bouton « Créer », c'est-à-dire au moins un événement), Profil (`AccountHome`, titre « Profil »,
  révélée quand la photo et le nom sortent ; pas pour un prestataire sur `/pro/compte`, qui garde sa navbar ;
  sous-rubriques `?rubrique=` inchangées), Messages (`PhoneConversationList`, « Messages », sans action : la loupe et
  « ⋮ » restent dans la page ; pas en mode sélection, qui a son propre en-tête, ni pour un prestataire sur
  `/pro/messages`). Choix du titre : question n° 86.
- **Tests** : faux `IntersectionObserver` piloté déplacé dans `src/test/intersectionObserver.ts` (réutilisé par
  `EventDetailsPhone.test.tsx`) ; `MobilePageHeader.test.tsx` (sans Retour, `revealOnScroll`, rien ne change sans) ;
  `useTabRootHeader.test.tsx` (les 4 pages, Messages en mode sélection et côté prestataire, « + » seulement avec des événements, rien tout en haut, sous-rubrique,
  prestataire, barre d'onglets là, pas de navbar ni d'en-tête de secours). Playwright `tab-root-header.spec.ts`
  (390 × 844 : Favoris avec un cœur, Mes événements et Messages d'Aïssatou, Profil ; 1280 × 800 : aucune barre, navbar là) ;
  `phone-no-navbar`, `events-phone`, `account-phone`, `tab-bar`, `favorites`, `messages-phone`, `messages-selection`,
  `chat-mobile`, fiche prestataire et `a11y` verts.

## Site sur téléphone : plus de navbar côté client et visiteur (10/12/2026)

Demande de Mouss : retirer la navbar (logo + ☰) de tous les écrans du site sur téléphone. Choix de Mouss : **côté
client et visiteur seulement** ; l'espace pro et le back-office la gardent (leur seul menu). Branche
`feat/telephone-sans-navbar` (après #144). Rien ne change à partir de 768 px.

- **`Navbar`** : sous 768 px, masquée pour tout le côté client (avant : seulement là où il y avait la barre
  d'onglets ou un en-tête de page). Sans onglets ni en-tête de page (chargement, erreur, « introuvable »,
  déconnexion…), elle pose **`PhoneFallbackHeader`** : `MobilePageHeader` avec « Retour » seul (page précédente du
  site, sinon l'accueil) et sa place réservée ; il disparaît dès que la page affiche son en-tête.
- **`usePhonePageHeader`** (`components/layout/`) : l'en-tête d'une page simple (`MobilePageHeader` +
  `MobilePageHeaderSpacer` + titre au centre). Utilisé par « Demander les devis »
  (Retour à l'événement) et « Demander un devis » (Retour au profil) ; leur lien « Retour » disparaît sur téléphone.
- **Ce qu'on perd sur téléphone** : l'icône Profil et le menu ☰ n'existent plus côté visiteur. La modal « Se
  connecter ou s'inscrire » ne s'ouvre plus sur téléphone (l'onglet « Connexion » mène à `/connexion`) ;
  « Devenir prestataire » reste dans le pied de page ; la langue, seulement dans « Mon compte » une fois connecté
  (traduction pas encore faite, n° 65). Voir la question n° 85.
- **Tests** : `PhoneFallbackHeader.test.tsx` (accueil sans en-tête de secours, fiche introuvable avec Retour, fiche
  sans doublon, espace pro avec navbar) ; `EventDetailsPhone.test.tsx` (chargement et 404 : en-tête de secours) ;
  `MobileTabBar.test.tsx` mis à jour ; Playwright `phone-no-navbar.spec.ts` (visiteur : accueil, recherche,
  connexion, FAQ, fiche, introuvable ; cliente : devis, demande de devis, un seul Retour ; pro : navbar) ;
  `auth-modal.spec.ts` et `hamburger-menu.spec.ts` passent en grands écrans seulement ; `header-scroll.spec.ts`
  et `events.spec.ts` adaptés ; `events-phone.spec.ts` stabilisé.

## « Ajouter un prestataire » par la vraie recherche du site (10/12/2026)

Branche `feat/web-recherche-pour-evenement`. Site seulement ; `apps/mobile` ne bouge pas (voir `reports-mobile.md`).

- **Supprimé** : la page `AddEventProviderPage` (`/evenements/:id/ajouter`, une 2e recherche, plus pauvre) et ses tests.
  La route reste comme **redirection** (`AddProviderRedirect`, `Navigate replace`) vers la recherche « pour cet
  événement », en gardant `?categorie=` : les anciens liens et favoris du navigateur marchent. Événement introuvable :
  `/recherche?categorie=…`, sans contexte. Plus aucun lien vers `/ajouter` dans le code (hors redirection).
- **La recherche « pour un événement »** : `/recherche?evenement=<id>&categorie=…&ville=…&date=…` (règle dans
  `regles-metier.md`). `eventSearchUrl(event, groupSlug?)` (`features/events/lib/eventSearch.ts`, fonction pure,
  filtres écrits par `paramsFromFilters`, non modifiée) ; `useEventSearchContext()` lit `evenement` et charge
  l'événement avec `useEvent`, ou renvoie `null`. `useSearchFilters` garde `evenement` à chaque changement de
  filtre, « Effacer les filtres » compris.
- **Points d'entrée** : « Ajouter un prestataire » de « Mon événement » (téléphone et ordinateur, état vide
  compris), « Trouver » de « À trouver » (avec la famille), le lien de « Demander les devis » et l'écran « Ton
  événement est prêt » (avant : `groupSearchHref`, sans contexte ; supprimé).
- **Écran** : `SearchResults` reçoit trois props génériques (`banner`, `cardAction`, `profileHref`) ; `SearchPage` les
  remplit avec `EventSearchBanner` (« Pour : nom · date », « Retour à l'événement », croix qui retire `evenement`),
  `AddToEventCardButton` (« Ajouter » → `useAddEventProvider` sans quitter la page, toast « Ajouté à … » avec
  « Voir l'événement » ; « Ajouté » si déjà là) et le lien de la fiche avec `?evenement=`. `ProviderCard` a un
  emplacement `action` en bas (au-dessus du lien qui couvre la carte, comme le cœur, qui reste en place). Les pages
  catégorie ne changent pas.
- **Fiche prestataire** avec `?evenement=` : `AddToEventButton` devient « Ajouter à <événement> » (un clic) +
  « Autre événement… » (la fenêtre habituelle).
- **Tests** : `eventSearch.test.ts`, `useEventSearchContext.test.tsx` (valide, introuvable, supprimé, autre compte,
  sans connexion, compte prestataire), `SearchPageEvent.test.tsx` (bandeau, Ajouter / Ajouté, toast, contexte gardé
  après tri et « Tout effacer », croix, lien de fiche, contexte ignoré, régression sans contexte, fiche, redirection
  de l'ancienne adresse) ; `EventDetailsPage.test.tsx` et `EventFormPage.test.tsx` (liens). Playwright
  `events-search.spec.ts` (390 × 844 et 1280 × 800 : bandeau, ajout depuis une carte puis « Retour à l'événement »,
  « Trouver » filtré, redirection ; régression sans contexte) ; `events.spec.ts` adapté.

## « Mon événement » sur téléphone : en-tête de page réutilisable (10/12/2026)

Suite de la PR 3 (#143). Branche `feat/evenements-entete-telephone`. Sous 768 px seulement ; ordinateur et tablette
inchangés ; `apps/mobile` ne bouge pas (son écran d'événement a déjà son en-tête natif).

- **`MobilePageHeader`** (`components/layout/`), tiré de l'en-tête de la fiche : `title`, `showTitle`, `onBack`,
  `backLabel` (« Retour »), `actions`, `solidAfter` (40) ; fixe, `md:hidden`, sous la zone de sécurité, hauteur
  `MOBILE_PAGE_HEADER_HEIGHT` (64) ; transparent puis fond flouté + bordure + ombre en fondu (250 ms, calque
  derrière les boutons) ; titre centré en fondu, « … », `aria-hidden` ; appelle `useHidePhoneNavbar()`.
  **`MobileHeaderButton`** : le bouton rond (44 px, fond clair flouté, focus visible, `active:scale-95`), utilisable
  comme déclencheur Radix. Règle dans `conventions.md` : ne pas recopier l'en-tête.
- **Déplacés** : `useScrolledPast` et `StickyTitle` (ex-`ProviderStickyTitle`) dans `components/layout/`,
  `useInView` dans `hooks/`. **`ProviderMobileHeader`** devient une fine couche (Partager + Favoris) ; ses
  identifiants de test ne changent pas. `ProfileTabs` lit `MOBILE_PAGE_HEADER_HEIGHT`.
- **« Mon événement »** (téléphone, `useIsPhone`) : plus de navbar ; en-tête avec Retour (`navigate(-1)` si on vient
  du site, sinon `/evenements`), nom de l'événement au centre quand le h1 passe sous l'en-tête, menu « ⋮ »
  (Modifier, Supprimer) dans un `MobileHeaderButton` ; pas de Partager (V2). Le bandeau touche le haut de l'écran
  et passe sous l'en-tête ; les onglets se collent sous l'en-tête (fond flouté). L'ancienne barre (retour, « Mon
  événement », « ⋮ ») n'existe plus sur téléphone ; ordinateur et tablette gardent « Mes événements » et « ⋮ »
  au-dessus du bandeau. Les boutons du bas (Ajouter un prestataire, Demander les devis) sont **fixés** en bas de
  l'écran (`fixed`, posés dans `body` par un portail ; ils étaient en `sticky` et se décollaient à la fin de leur
  bloc, et le fondu d'arrivée d'`EventsLayout`, un `transform` sur `main`, déplaçait une barre `fixed` avec la
  page) ; leur hauteur est réservée en bas de la page (`body:has([data-phone-action-bar])`, `index.css`). Pas de
  barre d'onglets sur cette page.
- **Tests** : `MobilePageHeader.test.tsx` (Retour, actions, `data-solid` au seuil, titre, navbar masquée
  seulement pendant l'affichage) ; `EventDetailsPhone.test.tsx` (en-tête, pas de doublon, menu « ⋮ », titre au
  centre, Retour direct et par l'historique, onglets collants, chargement et 404 gardent la navbar) ; tests de la
  fiche inchangés et verts. Playwright `events-phone.spec.ts` (390 × 844 : pas de navbar ni Hamburger, en-tête
  transparent puis plein, nom au centre, onglets collés, actions du bas, Retour, « ⋮ » ; 1280 × 800 : navbar) ;
  `provider-profile-mobile.spec.ts` et `a11y.spec.ts` (fiche et « Mon événement ») toujours verts.

## Refonte Événements, PR 3 : page « Mon événement » du site (10/12/2026)

Suite des PR 1 (#141) et 2 (#142). Maquette : écrans « Mon événement » (téléphone) et « (ordinateur) ». Branche
`feat/evenements-mon-evenement`. `apps/mobile` ne bouge pas (report M-12).

- **Page** `/evenements/:id` réécrite : barre du haut (retour, « Mon événement » sur téléphone, menu « ⋮ » :
  Modifier l'événement, Supprimer l'événement), bandeau dégradé (type, nom, date « · dans N jours », lieu, invités,
  « Modifier »), onglets Radix **Vue d'ensemble / Budget / Prestataires** (`?onglet=budget|prestataires`).
- **Vue d'ensemble** : carte Budget, « Mes prestataires (n) » (3 au plus, « Tout voir »), à droite sur ordinateur
  « À trouver » (`groupsToFind` sur `desiredGroups`, remplace « Complétez votre événement ») et les actions
  (Demander les devis, Ajouter un prestataire). Chaque prestataire affiche le montant de son dernier devis, ou
  « devis attendu ».
- **Jauge** `BudgetRing` : **SVG maison, sans librairie** (décision dans `produit.md`) ; deux cercles (fond `muted`,
  progression `primary` ou `destructive` en dépassement, bout arrondi, départ en haut) ; géométrie par `ringGeometry`
  (`@afro/common`, prête pour `react-native-svg`) ; remplissage animé 0,8 s (Motion), aucun si « réduire les
  animations » ; `role="img"` + `aria-label` complet, centre `aria-hidden` ; sans budget : anneau vide et « — ».
- **Carte Budget** : total « privé », Engagé (devis acceptés), Reste ou Dépassement (rouge), « Devis reçus : X € »
  (nouveau champ `pending` de `computeEventBudget`, pas compté dans l'engagé, n° 82) ; sans budget : « Ajouter un
  budget » → `/modifier?etape=4`. **Onglet Budget** : détail par prestataire (`eventBudgetLineState` : Engagé, Devis
  reçu, En attente) et rappel « Les prestataires ne voient que la fourchette … ».
- **Textes** : tutoiement sur toute la page (n° 83).
- **Tests** : common `eventPlanning.test.ts` (`ringGeometry` 0 / 50 / 100 / 150 %, `groupsToFind`),
  `eventBudget.test.ts` (`pending`, `eventBudgetLineState`) ; web `BudgetRing.test.tsx` (aria-label, sans budget,
  dépassement en `destructive`), `EventDetailsPage.test.tsx` (bandeau, onglets, jauge, dépassement, sans budget,
  détail, « À trouver », Tout voir, retirer, retenir, supprimer via « ⋮ », 404), `eventLib.test.ts`
  (`daysUntilLabel`) ; Playwright `events.spec.ts` (jauge sur 390 × 844 et 1280 × 800 : 0 %, puis 4 % après
  acceptation du devis de 550 € de Compagnie Akwaba) et `a11y.spec.ts` (aperçu, onglet Budget, menu).
- Choix par défaut : question n° 84.

## Refonte Événements, PR 2 : parcours de création du site (10/12/2026)

Suite de la PR 1 (#141). Maquette : écrans « Créer un événement (parcours) » et « (ordinateur) ». Branche
`feat/evenements-parcours-creation`. `apps/mobile` ne bouge pas (report M-11).

- **5 étapes + récapitulatif + succès**, même parcours pour créer (`/evenements/nouveau`) et modifier
  (`/evenements/:id/modifier`) : Type (6 tuiles avec sous-titre), Date et lieu (nom proposé selon le type), Invités
  (grand compteur − / + par 10, raccourcis 30 à « 300 et + », saisie au clavier), Budget (curseur 500 € à 30 000 €,
  montant précis jusqu'à 100 000 €, « soit environ X € par invité », fourchette vue par les prestataires, « Je ne sais pas
  encore », « Passer »), Prestations (8 familles, pré-cochées, badge « Suggéré »). Récapitulatif : « Modifier » ramène à
  l'étape, puis « Continuer » revient au récapitulatif. Succès (`?cree=<id>`) : « Prestataires à trouver », chaque ligne
  ouvre la recherche filtrée (famille + ville), « Voir mon événement ».
- **Téléphone** : plein écran (navbar et barre d'onglets masquées, posé dans `body` par un portail), en-tête retour /
  « Étape x sur 5 » / croix (confirmation si le brouillon a changé), barre de progression, « Continuer » collé en bas,
  grisé tant que l'étape n'est pas valide (un appui montre alors les erreurs).
- **Quitter une création pas terminée** (demande de Mouss) : dès qu'une réponse est donnée, partir par la croix,
  « Annuler la création », un lien de la navbar ou des onglets, ou le bouton « retour » du navigateur ouvre « Quitter la
  création ? » (`useBlocker`) ; « Quitter » vide le brouillon. Fermer l'onglet ou recharger : l'avertissement du
  navigateur (`beforeunload`). Changer d'étape, créer ou enregistrer ne demandent rien.
- **Ordinateur** : colonne des étapes (320 px) avec ronds numérotés, coche et réponse donnée ; clic sur une étape
  atteignable ; contenu de 680 px, « Retour » / « Continuer » en bas ; types sur 3 colonnes, prestations sur 2.
- **Partagé** (`@afro/common`) : `validateEventFlowStep`, `emptyEventFlowDraft`, `flowDraftFromEvent`,
  `draftBudgetAmount`, `SUGGESTED_EVENT_NAMES`. `EventDraft` gagne `budgetAmount` et `desiredGroups` facultatifs (l'app
  ne les remplit pas, son envoi ne change pas).
- `EventStepper` (3 étapes) supprimé. La description n'est plus dans la création ; en modification, elle est dans le
  récapitulatif.
- **Tests** : `eventForm.test.ts` (common), `eventLib.test.ts`, `EventFormPage.test.tsx` (parcours complet, « Passer »,
  date passée, saut d'étape, modification, ancienne fourchette gardée, confirmation), `EventFormPhone.test.tsx`
  (téléphone) ; Playwright `events.spec.ts` : création sur téléphone (390 × 844) et ordinateur (1280 × 800),
  modification.
- Choix par défaut : question n° 83.

## Refonte Événements, PR 1 : modèle et base (10/12/2026)

Première des 3 PR de la refonte « Créer un événement » du site (maquette : artifact « refonte Événements »). Branche
`feat/evenements-modele-budget`. Rien de visible encore : `apps/web` et `apps/mobile` ne bougent pas.

- **Schémas** (`schemas/event.ts`) : `budgetAmount` (centimes, 0 à 100 000 €, `null` = « Je ne sais pas encore ») et
  `desiredGroups` (familles de prestataires, au moins une, sans doublon). Facultatifs en entrée pour l'ancienne app.
  `eventDetailsSchema` : chaque prestataire porte son dernier devis (`latestQuote` : montant, statut).
- **Règles** (`rules/event.ts`, `utils/eventPlanning.ts`) : `budgetRangeFromAmount`, `resolveEventBudget`,
  `computeEventBudget`, `suggestedGroups`, `categoryGroups`. Voir `regles-metier.md`.
- **Base** : migration `20261211100000_evenements_budget_prestations.sql` : colonnes `budget_amount`,
  `desired_groups` ; trigger qui impose la fourchette et vérifie les familles ; anciens événements rattrapés (groupes
  de leurs prestataires, sinon suggestion du type) ; `my_events` gagne `latest_quote`. RLS inchangée.
- **Démo** : le mariage d'Aïssatou a un budget de 15 000 € et 7 prestations souhaitées ; l'anniversaire garde
  « Je ne sais pas » côté montant. `supabase/seed.sql` régénéré.
- **Tests** : `eventBudget.test.ts` (bornes, suggestions, budget, schéma) ; contrat commun mock + Supabase (montant →
  fourchette, ancienne app, familles refusées, le prestataire ne voit que la fourchette, `latestQuote` et engagé) ;
  pgTAP `15_evenements_budget.test.sql` (confidentialité du montant, trigger, `my_events`).
- Choix par défaut : question n° 82.

## Messagerie : mode sélection dans l'app mobile, PR 3 (10/12/2026)

Même comportement que le site (PR 2), dans l'onglet Messages de l'app (client et pro). Report M-10. Branche
`feat/conversations-actions-app` ; `apps/web` n'est pas touché. Fiche : `docs/mobile-messages-selection-validation.md`.

- **Entrer** : bouton « ⋮ » (`Options`) à droite de l'en-tête → petit menu « Choisir des discussions » ; ou **appui
  long** sur une conversation (elle est déjà cochée). Pas de retour haptique : l'app n'en a pas encore (`expo-haptics`
  absent), on n'ajoute pas de dépendance pour ça.
- **Mode sélection** : cases rondes à gauche (le chevron disparaît), toucher la ligne coche ; en haut « Annuler »,
  « N sélectionnée(s) » (ou « Choisir des discussions »), « Toutes » / « Aucune ». La recherche se ferme ; les pastilles
  restent, la sélection ne garde que les lignes affichées. Le bouton « retour » d'Android et le changement d'écran en
  sortent.
- **Barre d'actions** Lu, Non lu, Archiver (Désarchiver dans « Archivées »), Supprimer, à la place exacte de la barre
  d'onglets en verre, qui se cache (`tabBarStore` : compteur `hiddenBy`, hook `useHideTabBar`).
- **Filtre « Archivées »** ajouté à `CONVERSATION_FILTERS` ; les archivées sortent de Tous, Non lus et Devis, et de leurs
  compteurs (corrige le point 3 de la question n° 81). Si tout est archivé, « Tous » affiche « Toutes tes discussions
  sont archivées » + « Voir les archivées » (au lieu de « Pas encore de messages »).
- **Supprimer** : `ConfirmModal` (comme les autres suppressions de l'app). **Toasts** : le `Toaster` existant, 3 s.
- **Animation légère** (demande de Mouss) : en entrant, l'en-tête apparaît en fondu, les cases rondes en petit zoom,
  la barre d'actions monte du bas (et y redescend en sortant) ; le titre « Messages » revient en fondu. Reanimated, qui
  suit « Réduire les animations ».
- **Correctif vu sur le simulateur** : la roue « tirer pour rafraîchir » tournait aussi pendant le rechargement
  automatique (toutes les 7 s, et après chaque action), ce qui faisait sauter la liste vers le bas. Elle ne tourne
  plus que si on a tiré.
- **Textes** : ceux du site (`messages.selection`, `@afro/common`), plus 3 clés pour l'état « tout archivé »
  (`messages.allArchivedTitle`, `allArchivedHint`, `showArchived`, fr et en).
- **Tests** jest-expo + RNTL : `selection.test.tsx` (9 cas : menu → mode sélection et barre d'onglets cachée, appui
  long, Toutes / Aucune / Annuler, sélection limitée aux lignes affichées, Non lu (un seul appel, toast), Archiver puis
  Désarchiver, Supprimer avec confirmation et Annuler, erreur, tout archivé, anglais + thème sombre) ;
  `conversationList.test.ts` (Archivées et compteurs). Captures sur simulateur iOS (clair, sombre, anglais).

## Messagerie : mode sélection sur le site, PR 2 (10/12/2026)

Suite de la PR 1 (#138, serveur). Maquette : écran « Messages (liste) », « ⋮ » → « Choisir des discussions ». Branche
`feat/conversations-actions-site`. Téléphone **et** ordinateur ; `apps/mobile` n'est pas touché (PR 3 juste après).

- **Bouton « ⋮ »** (`Options`, `aria-haspopup="menu"`, `aria-expanded`), à droite de la loupe sur téléphone et en haut de
  la liste de gauche sur ordinateur ; menu Radix (Échap le ferme et rend le focus au bouton) : « Choisir des discussions ».
- **Mode sélection** : case ronde devant chaque ligne (`role="checkbox"`, `aria-checked`, toute la ligne coche) ; en
  haut « Annuler », « N sélectionnée(s) » (ou « Choisir des discussions »), « Toutes » / « Aucune » ; les filtres restent
  utilisables, la sélection ne garde que les conversations affichées ; Échap ou « Annuler » en sortent.
- **Barre d'actions** Lu, Non lu, Archiver (Désarchiver dans « Archivées »), Supprimer, grisée sans sélection : sur
  téléphone à la place de la barre d'onglets (`stores/mobileTabBar.ts`), sur ordinateur sous la liste.
- **Filtre « Archivées »** (dernière pastille, `?filtre=archivees`) ; les archivées sortent des autres filtres et du
  nombre de « Non lus ». **Sur ordinateur**, la liste de gauche a maintenant les mêmes pastilles que le téléphone.
- **Supprimer** : confirmation `ConfirmDialog` (panneau du bas sur téléphone, fenêtre sur ordinateur), bouton rouge ; le
  toast précédent est fermé pour ne pas cacher le titre.
- **Après l'action** : un seul appel (`useUpdateConversations`), toast court (« 2 discussions archivées »), sortie du mode
  sélection, liste rechargée (React Query). Erreur : toast, la sélection reste. `useUpdateConversations` n'attend plus
  le rechargement de la liste pour finir (sinon, pendant le rafraîchissement automatique des 7 s du faux serveur, la
  barre restait grisée plusieurs secondes : vu en Playwright).
- **Textes et logique partagés** avec l'app : `@afro/common` `utils/conversationSelection.ts` (français et anglais,
  pluriels, `selectionActions`, `toggleAllVisible`, `keepVisibleSelection`…), recopiés dans l'i18n (`messages.selection`).
- **Tests** : Vitest `conversationSelection.test.ts` (common), `conversationFilters.test.ts` (Archivées),
  `MessagesSelection.test.tsx` (téléphone : menu et Échap, entrée / sortie, compteur, Toutes / Aucune, actions grisées,
  sélection limitée aux lignes affichées, Non lu, Archiver / Désarchiver, Supprimer avec confirmation, erreur) et
  `MessagesSelectionDesktop.test.tsx` ; Playwright `messages-selection.spec.ts` (téléphone au format iPhone 13 et
  ordinateur : Non lu → « Non lus », Lu, Archiver → « Archivées » → Désarchiver, Supprimer, puis Saveurs de Dakar :
  rien n'a changé) et `a11y.spec.ts` (menu, mode sélection, confirmation).
- Le test `GuidedSearch.test.tsx` (« s'ouvre par étapes et mène aux résultats ») échoue parfois, aussi sur `dev` sans
  cette PR (1 fois sur 3 en local, déjà vu en CI sur #138) : à stabiliser dans une PR à part.

## Messagerie : actions sur plusieurs conversations, PR 1 serveur (10/12/2026)

Demande de Mouss : faire marcher le bouton « ⋮ » de la liste des messages du site (maquette : « Choisir des
discussions »). Deux PR : **PR 1 (celle-ci) = serveur**, PR 2 = écran du site (téléphone et ordinateur), après
validation de Mouss. Branche `feat/conversations-actions-serveur`. Règles : `regles-metier.md`, « Messagerie : actions
sur plusieurs conversations » ; choix par défaut : question n° 81.

- **Supabase** (migration `20261210100000_actions_conversations.sql`, les anciennes ne bougent pas) : table
  `conversation_states` (un état par conversation **et par participant** : `archived_at`, `deleted_at`,
  `marked_unread`), RLS « mes lignes, de mes conversations seulement » ; fonction `update_my_conversations(p_ids,
p_action)` (read | unread | archive | unarchive | delete, tout ou rien, 404 pour une conversation qui n'est pas à
  moi) ; `mark_conversation_read` retire aussi « non lue » ; trigger `messages_unarchive_conversation` (désarchive
  quand l'autre écrit) ; vue `my_conversations` : supprimées cachées tant qu'aucun message plus récent n'arrive,
  `unread_count` d'au moins 1 si « non lue », nouvelles colonnes `archived` et `deleted_at`.
- **`@afro/common`** : `conversationActionSchema`, `updateConversationsInputSchema`, `conversationStateSchema`, champ
  `archived` dans `ConversationSummary` ; opération `updateConversations(ids, action)` (HTTP : `POST
/conversations/actions`), branchée sur Supabase (`requests.ts` : le fil ne renvoie que les messages d'après la
  suppression) et sur le faux serveur (table `conversationStates`, mêmes règles, `mocks/conversations.ts`) ; hook
  `useUpdateConversations` (recharge la liste et les fils).
- **App mobile** : aucun code changé (question n° 81, report M-10).
- **Tests** : 5 scénarios de contrat « mode sélection » (`requests.contract.ts`, joués sur le faux serveur et sur
  Supabase) ; pgTAP `14_actions_conversations.test.sql` (RLS, refus pour un non-participant, désarchivage et
  réapparition après un nouveau message, rien ne change pour l'autre participant, aucun message effacé) ; schéma
  dans `inputs.test.ts`. Pas de capture : rien de visible dans cette PR.

## Messagerie du site sur téléphone, façon app (10/12/2026)

Demande de Mouss, d'après la maquette validée (écrans « Messages (liste) » et « Messages (conversation) »). Branche
`feat/messages-telephone`. Visuel et mise en page seulement : ni base, ni serveur, ni ApiClient ; rien ne change à partir de
768 px, ni dans l'app mobile.

- **Liste** (`PhoneConversationList`) : grand titre « Messages », loupe qui ouvre « Rechercher un prestataire » (filtre la
  liste déjà chargée par nom, sans accents ni majuscules), pastilles défilantes Toutes / Non lus (nombre de conversations
  non lues) / Devis / Réservations (`role="tablist"`, filtre dans `?filtre=`). Lignes de 72 px et plus : avatar de 52 px,
  nom, étiquette d'état (« Devis reçu », « Réservé », « Demande envoyée » ; côté prestataire « Devis envoyé »,
  « À traiter »), dernier message coupé, heure ou date, pastille orange des non-lus ; nom et message plus gras si non lu.
  La barre d'onglets du bas reste, « Messages » actif.
- **Statut des demandes** : il n'est pas dans le résumé d'une conversation. On le prend dans la liste des demandes
  (`useQuoteRequests`, déjà utilisée par « Mes demandes »), comme le fait l'app (`useConversationList`). Tant qu'elle
  n'est pas chargée, seules « Toutes » et « Non lus » s'affichent (question n° 80).
- **Fil** (plein écran) : en-tête blanc (retour, avatar, nom + « Pro vérifié », « catégorie · ville », bouton rond vers
  la fiche du prestataire), carte de la demande (type, date, invités, statut ou montant du devis, « Voir »), séparateurs
  de jour (« Hier », « Aujourd'hui »…) et l'heure seule dans les bulles, bulles blanches pour l'autre, messages système
  en bandeau doré, « Coordonnées masquées » en encadré, bouton Envoyer orange. Pas de trombone : l'envoi de pièce jointe
  n'existe pas encore.
- **Demande de Mouss en cours de route** : la rangée Mes demandes / Réservations / Messages / Mon compte est retirée en haut
  de « Messages » sur téléphone (comme « Mon compte ») ; et la loupe s'anime : le champ de recherche se déplie en
  glissant depuis la loupe, qui tourne en croix (coupé par « réduire les animations »). Après l'envoi d'une
  demande, « Ta demande est envoyée » contient un lien vers « Mes demandes » (téléphone), puisque la rangée n'est plus là.
- Bouton « Options » (⋮) à côté de la loupe, **sans action pour l'instant** (demande de Mouss ; `aria-disabled`, « Bientôt
  disponible ») : le menu et la sélection multiple viendront dans la prochaine PR (question n° 80).
- Tests : Vitest `conversationFilters.test.ts` (filtres, recherche, étiquettes, jours) et `MessagesPhone.test.tsx`
  (téléphone simulé, `src/test/phoneViewport.ts`) ; Playwright `messages-phone.spec.ts` (téléphone : filtres, recherche,
  fil, envoi, retour ; ordinateur : inchangé) et `a11y.spec.ts` (liste filtrée et fil).

## « Mon compte » du site sur téléphone, façon app (10/12/2026)

Demande de Mouss, d'après la maquette validée (5 écrans téléphone). Branche `feat/compte-telephone`. Seulement le site
sous 768 px : **rien ne change à partir de 768 px** (bannière, menu des rubriques, rubrique), ni dans l'app mobile.

- **Accueil du compte** (`/espace/compte` ou `/pro/compte` sans `?rubrique=`) : `AccountHome`. En haut, la photo ronde
  (ou les initiales) avec un crayon (`ProfilePhotoEditor`, variante `compact` ; la photo est enregistrée dès qu'elle est
  choisie), le nom, l'e-mail, le badge « Particulier » / « Prestataire », « Ville · membre depuis … » ; ce bloc ouvre
  « Informations personnelles ». Puis des cartes de lignes (`lib/accountHome.ts`, `accountHomeGroups`) :
  « Mon compte » (rubriques ; sans « Préférences » pour un prestataire), « Mon activité » (client : Mes réservations,
  Mes avis, sans pastille), « Aide » (Comment ça marche, FAQ, CGU). « Se déconnecter » en rouge, avec la confirmation
  en panneau qui monte du bas (`ConfirmDialog`, option `sheetOnPhone`). Un h1 « Mon compte » masqué.
- **Rubrique en plein écran** (`?rubrique=…`) : en-tête « ← titre » (retour à l'accueil du compte), puis le contenu
  habituel, restylé sur téléphone (champs de 48 px, boutons pleine largeur, zone « Supprimer mon compte » encadrée de
  rouge).
- **Notifications** : sur téléphone, E-mail et SMS seulement (`visibleNotificationChannels`) ; la valeur
  « Application » (pour l'app) est gardée telle quelle à l'enregistrement. Ordinateur : question n° 79.
- **Rangées de liens du haut retirées** sur « Mon compte » en téléphone (demande de Mouss en cours de route) : les
  grands onglets de l'espace client et les onglets défilants de l'espace pro. Le client garde la barre d'onglets du
  bas (« Profil » actif) ; le prestataire garde la barre du haut et son menu ☰.
- Le choix téléphone / ordinateur se fait par `useIsPhone` (`src/hooks/useIsPhone.ts`, `matchMedia`), car le
  CONTENU change (sans paramètre : accueil sur téléphone, « Informations personnelles » sur ordinateur).
- Tests : Vitest `accountLib.test.ts` (lignes de l'accueil client / prestataire, canaux affichés) et
  `AccountPhone.test.tsx` (téléphone simulé : accueil, rubrique puis retour, déconnexion, valeur « Application »
  conservée) ; Playwright `account-phone.spec.ts` (téléphone : client, prestataire, chaque rubrique puis retour,
  déconnexion ; ordinateur : page inchangée), `a11y.spec.ts` (chaque rubrique sur téléphone).
  `account.spec.ts` (parcours ordinateur) ne tourne plus sur le projet téléphone.

## Barre d'onglets en verre : lisible sur photo et texte foncé (10/12/2026)

Demande de Mouss : sur le site sur téléphone, la barre du bas devenait illisible au-dessus d'un texte foncé ou d'une
photo (voile à 0,45, flou de 20 px). Branche `fix/onglets-verre-lisibles`.

- **Contraste calculé dans le pire cas** : le voile mélangé à un fond uni noir (verre clair) ou blanc (verres sombres),
  puis la couleur des onglets sur ce mélange. Avant : onglet inactif à 1,1:1 sur du noir. Après : tout ≥ 4,5:1
  (texte), donc ≥ 3:1 pour les icônes de même couleur.
- **Valeurs partagées** (`TAB_BAR_GLASS`, `packages/common/src/utils/tabBar.ts`) : voile 0,80 (clair) et 0,85
  (sombre, pro) ; gris inactifs ajustés en gardant leur teinte (clair `#615249`, sombre `#B8A89B`, pro `#C9BBAF`) ;
  nouveaux `halo` (couleur du verre, 0,9) et `solidVeil` (0,95) ; `TAB_BAR_BLUR_PX` = 28.
- **Site** (`MobileTabBar.tsx`, `index.css`) : flou 28 px + `saturate(1.5)` ; repli
  `@supports not (backdrop-filter…)` avec le voile presque opaque ; halo `drop-shadow` autour des icônes et des noms.
- **App** (`GlassTabBar.tsx`) : mêmes voiles et couleurs (partagés) ; halo sur les noms (`textShadow`). Pas de halo
  sur les icônes : les SVG de React Native n'ont pas de `drop-shadow` simple, et le voile plus opaque suffit au
  contraste. Le flou de l'app garde son intensité (`TAB_BAR_BLUR_INTENSITY`, autre échelle).
- **Tests** : Vitest (`tabBar.test.ts` : valeurs et contraste du pire cas ; `MobileTabBar.test.tsx` : voile, flou,
  halo posés), Jest (`tabLabels.test.tsx` : couleur et halo des noms), Playwright `tab-bar-glass.spec.ts` (téléphone,
  clair et sombre, au-dessus des photos de l'accueil et du pied de page foncé, captures jointes au rapport).

## Onglet « Connexion » et pages « Connecte-toi » du site (10/12/2026)

Demande de Mouss. Branche `feat/onglet-connexion`.

- **Libellé du dernier onglet** (site sur téléphone et app) : « Connexion » (« Log in ») quand personne n'est
  connecté, « Profil » sinon. Choix fait à un seul endroit : `tabLabelKey(tab, isSignedIn)`
  (`packages/common/src/utils/tabBar.ts`), nouvelle clé `tabs.signIn` (fr et en). Le nom lu par les lecteurs d'écran
  suit. Site : `mobileTabLabel` / `mobileTabHref` (`mobileTabs.ts`), « Connexion » mène à
  `/connexion?retour=/espace/compte`. App : `ClientTabsLayout` ; toucher « Connexion » ouvre l'écran Bienvenue
  (`startAuth('/compte')`), puis retour sur Profil.
- **Site, `SignInRequired`** (`features/auth/components/SignInRequired.tsx`, même nom et même rôle que dans l'app) :
  déconnecté, `/evenements` et `/espace/messages` (et ses conversations, même page) gardent leur adresse et la barre
  du bas avec le bon onglet actif ; à la place du contenu : le titre de la page, un cadenas, « Connecte-toi », la
  phrase de l'app (`events.signIn`, `messages.signIn`), « Se connecter » et « Créer un compte » (`?retour=` vers la
  page). Ordinateur compris. Les autres pages protégées redirigent toujours vers la connexion (`RequireAuth`).
  `ClientLayout` n'affiche pas les onglets « Espace client » à un visiteur.
- **Tests** : Vitest `tabBar.test.ts` (`tabLabelKey`, clés fr / en), `MobileTabBar.test.tsx` (Connexion / Profil,
  libellés identiques à l'app), `SignInRequired.test.tsx`, gardes et Événements adaptés. App : `tabLabels.test.tsx`
  et `ClientTabsLayout.test.tsx`. Playwright `sign-in-required.spec.ts` (téléphone et ordinateur).
- **Questions** : n° 78.

## V2-1a, PR B : comptes séparés sur le site (09/12/2026)

Suite de la PR A (#132). Un prestataire connecté avait encore accès au côté client (et inversement) : le site
ne lisait pas encore le type de compte. Branche `feat/comptes-separes-site`.

- **Gardes** (`features/auth/lib/areaAccess.ts`, fonctions pures + `RequireAuth.tsx`) : `RequireAuth area="client"
| "provider" | "admin"` ; nouvelles gardes `ClientSideOnly` (accueil, recherche, catégories, favoris : visiteurs
  et clients) et `VisitorOnly` (« Devenir prestataire »). Prestataire sur une page client (`/`, `/recherche`,
  `/favoris`, `/evenements`, `/espace/…`, `/prestataires/:slug/demande`) → `/pro` ; client sur `/pro/…` ou
  « Devenir prestataire » → `/espace/demandes`. Nouvelle route `/pro/compte` (« Mon compte » du prestataire).
- **Plus de bascule** : boutons « Passer en mode client / mode pro » retirés, `useRememberSpace` et `lastSpace`
  supprimés.
- **Menus** : Hamburger connecté selon le type (prestataire : Tableau de bord, Demandes reçues, Agenda, Messages,
  Mon profil, Mon compte) ; menu du compte et avatar vers l'espace du compte ; pas de barre d'onglets du bas pour
  un prestataire ; logo vers `/pro` ; pied de page sans liens client pour un prestataire, « Je suis » réservé aux
  visiteurs ; « Comment ça marche » : boutons selon le type.
- **Fiche prestataire** : un prestataire ne voit que **sa** page, en aperçu (ni favoris, ni « Contacter »,
  ni « Ajouter à un événement », ni pied « Demander un devis » ; encart « Aperçu de ta page publique ») ; la page
  d'un autre prestataire le renvoie à son tableau de bord.
- **Inscription** : choix « Je cherche des prestataires » / « Je suis prestataire » (page `/inscription` et modal),
  client par défaut, `?type=prestataire` le préremplit ; « Continuer avec Google » ajouté à `/inscription`, le type
  voyage dans l'adresse de retour (`?type=`) et sert à `completeGoogleSignIn` si le compte est nouveau.
- **Devenir prestataire** : page des visiteurs, le bouton mène à `/inscription?type=prestataire&retour=/pro/onboarding`.
  Un prestataire sans profil (Khadija) : `/pro` et `/pro/profil` → `/pro/onboarding`, qui crée le brouillon tout
  seul (`StartOnboarding`).
- **Mon compte** : `/pro/compte` pour un prestataire, sans la rubrique « Préférences » (favoris).
- **Tests** : Vitest `areaAccess.test.ts`, gardes (`auth.test.tsx`), inscription (type, `?type=`, Google), aperçu de
  la fiche, Hamburger pro, pied de page, « Mon compte » pro. Playwright `separate-accounts.spec.ts` (ordinateur et
  téléphone) : pour Saveurs de Dakar et Aïssatou, liste d'adresses de l'autre côté → redirection ; aucun lien vers
  l'autre côté dans l'en-tête, le Hamburger (ou la barre d'onglets de la cliente sur téléphone) et le pied de page ;
  inscription « Je suis prestataire » → onboarding. « Parcours 5 » : Khadija arrive sur l'onboarding à la
  connexion. Suite Playwright complète verte.
- **Questions** : n° 77 (choix de la PR B). Suite : PR C (app mobile), après validation.

## V2-1a, PR A : comptes séparés client / prestataire, modèle et serveur (09/12/2026)

Décision de Mouss : **un compte est client OU prestataire, jamais les deux** (remplace « un compte, deux rôles » du
MVP). Fait en 3 PR, chacune validée avant la suivante : **A** modèle et serveur (celle-ci), **B** site, **C** app
mobile. Branche `feat/comptes-separes-modele`.

- **Commun** : `userSchema` perd `roles` et gagne `accountType` (`client` / `provider`, `accountTypeSchema`) et
  `isAdmin` (le back-office, à part) ; idem pour les comptes de démo. `signUpInputSchema` et
  `completeGoogleSignInInputSchema` acceptent `accountType` (absent = client, les formulaires le demanderont en
  PR B et C). Règles partagées `rules/accountType.ts` : `canAccessClientArea`, `canAccessProArea`,
  `canAccessAdminArea`, `ACCOUNT_TYPE_ERRORS` ; `canHaveProviderProfile` lit le type de compte.
  `USER_ROLE_LABELS` devient `ACCOUNT_TYPE_LABELS`.
- **Mocks** : 403 `client_account_only` quand un compte prestataire demande un devis, crée ou modifie un événement
  (y compris ses prestataires et l'envoi des demandes) ou ajoute un favori ; 403 `provider_account_only` quand un
  compte client crée un profil prestataire. Clé du localStorage : `mock-db:v4`.
- **Supabase** (migration `20261209120000_comptes_separes.sql`) : colonnes `profiles.account_type`, `is_admin`,
  `account_type_chosen` ; comptes existants convertis (profil prestataire → prestataire, sinon client) ; le type vient
  de l'inscription (`handle_new_user`) ou, pour Google, de `choose_my_account_type` (une seule fois) ; **triggers** qui
  refusent les écritures interdites (`quote_requests`, `events`, `event_providers`, `favorites`,
  `provider_profiles`), quel que soit le chemin (table ou fonction) ; `is_admin()`, `admin_set_user_status`,
  `admin_resolve_report`, `delete_my_account` et `start_provider_onboarding` réécrites sans `roles`, puis la colonne
  `roles` et le type `user_role` supprimés.
- **Démo** : chaque personne a son type ; un 4e compte de démo, **« Khadija, nouvelle prestataire »** (compte
  prestataire sans profil, pour l'onboarding) ; la demande que Mamadou envoyait comme client est passée à Moussa.
  `seed.sql` régénéré.
- **Apps** : seulement ce qu'il faut pour compiler avec le nouveau modèle (mêmes écrans). Le site et l'app gardent
  pour l'instant « Devenir prestataire » et le « mode pro » : ils partent en PR B et C. En attendant, un compte client
  qui clique « Créer mon profil » voit le refus du serveur.
- **Tests** : `accountType.test.ts` ; contrat `accountTypes.contract.ts` (mocks + Supabase : refus 403 des deux
  côtés, type de chaque compte de démo) ; contrats `accounts`, `myProvider`, `admin`, `myAccount`, `events` et
  `google` adaptés (inscription « prestataire ») ; pgTAP `01_comptes` (type à l'inscription, Google, colonnes non
  modifiables), `03_espace_pro` (refus pour une cliente, onboarding de Khadija) et nouveau `13_comptes_separes`.
  e2e « parcours 5 » : Khadija crée son profil. Suite Playwright complète : 220 tests verts.
- **Questions** : n° 55 à 57 tranchées (choix par défaut de Mouss) ; n° 76 (choix techniques à valider).

## Site sur téléphone : panneau des filtres en bas de l'écran, comme l'app (09/12/2026)

Demande de Mouss, après la PR #130. Branche `feat/filtres-web-bottom-sheet`. Ordinateur (colonne de gauche),
tablette (panneau latéral) et app mobile : inchangés.

- **Panneau du bas** (`FiltersSheet.tsx`) sur le composant **Drawer de shadcn/ui** (`components/ui/drawer.tsx`,
  nouvelle dépendance `vaul`, bâti sur le Dialog de Radix déjà utilisé) : fond assombri, coins arrondis, poignée,
  92 % de la hauteur (`92dvh`) ; fermé par la croix, le fond, Échap ou un glissement vers le bas (depuis la poignée
  ou l'en-tête : la liste qui défile ne déclenche pas le glissement, `data-vaul-no-drag`, pour ne pas gêner le
  curseur de budget). Focus piégé et rendu au bouton « Filtres ». « Réduire les animations » : pas de glissement
  (`index.css`).
- **En-tête fixe** (croix, « Filtres », « Effacer »), **pied fixe** « Afficher N prestataires » (N en direct d'après
  le brouillon, sans toucher à l'adresse). Sections repliables dans l'ordre de l'app (Catégorie, Lieu, Date, Budget,
  **Invités**, Note, Trier par, Origines, puis l'interrupteur « Vérifiés uniquement »), avec icône, valeur résumée à
  droite, flèche qui pivote, ouvertes d'office si un filtre est actif. Réglages réutilisés : `BudgetRangeFilter`,
  `RatingStars`, `DatePicker` (un mois), villes de « Où ? » (`suggestCities`), `Switch`.
- **Brouillon partagé** : la logique de l'app (`filterDraft.ts`) passe dans `@afro/common`
  (`utils/filterDraft.ts` : `PANEL_DRAFT_KEYS`, `draftFrom`, `draftChanges`, `applyDraft`, avec la liste des
  champs en paramètre) ; l'app garde ses fonctions, qui l'appellent. Le site y ajoute les invités
  (`lib/filterSheet.ts` : `SHEET_DRAFT_KEYS`, résumés des sections `sectionSummaries`). `SORT_LABELS` y est rangé.
- **Tests** : `filterDraft.test.ts` (common), `filterSheet.test.ts` et `SearchPage.test.tsx` +1 (brouillon, fermer
  sans appliquer, rouvrir, effacer, appliquer) ; jsdom : faux `setPointerCapture` (`test/setup.ts`) et fin
  d'animation simulée. e2e `search-filters-sheet.spec.ts` (vue iPhone 13 dans Chromium : hauteur, budget, note,
  croix, Échap, fond, focus rendu, application ; ordinateur inchangé) ; `search-results` et `discover` adaptés au
  panneau du bas sur téléphone. Suite complète : 220 tests Playwright verts.
- **Questions** : n° 75 (choix faits pour ce panneau).

## Filtres enrichis, PR 1 : ergonomie du panneau (09/12/2026)

Demande de Mouss : enrichir les filtres de la recherche (site et app) en 4 petites PR, chacune validée avant la
suivante (maquette validée : écrans « Résultats avec filtres enrichis » et « Panneau Filtres »). Branche
`feat/filtres-ergonomie`. PR 1 : l'ergonomie, sans nouveau champ en base.

- **Commun** : `budgetMin` (paramètre d'adresse `budget-min`, en euros ; `budget` reste le maximum) dans
  `providerSearchFiltersSchema`, `filtersFromParams` / `paramsFromFilters` ; `countActiveFilters` compte le budget
  pour **un** filtre. `utils/budgetRange.ts` : le curseur (0 à 5 000 € et +, pas de 50 €, en centimes ; les bouts =
  pas de limite) et l'histogramme (20 tranches de 250 €, la dernière prend tout ce qui dépasse).
- **Histogramme des prix** : nouvelle méthode `getPriceHistogram(filters)` de l'`ApiClient` (hook
  `usePriceHistogram`), calculée avec les autres filtres **sans le budget** (la fourchette se colore dessus). Faux
  serveur : `GET /api/search/price-histogram` (`priceHistogram`, `mocks/search.ts`, qui partage désormais le filtrage
  avec `searchProviders`). L'app se servait avant des 50 premiers résultats : c'est fini.
- **Supabase** : migration `20261209100000_filtres_budget.sql`. Le filtrage de `search_providers` est mis à part
  dans `search_matching_providers` (lignes complètes : **fermée à l'API**), utilisé par `search_providers` (qui gagne
  `p_budget_min` ; l'ancienne signature est supprimée) et par `search_price_histogram`. Les « sur devis » restent
  toujours dans les résultats. Tests pgTAP (+4), contrat (+2) et parité SQL / faux serveur (+5).
- **Site** (`SearchFilters.tsx`) : sections repliables (titre = bouton pleine largeur, chevron qui pivote,
  `aria-expanded`, ouvertes d'office si un filtre est actif) : Budget, Invités, Origine culturelle, Note et
  confiance. `BudgetRangeFilter` : deux `<input type="range">` superposés (clavier et lecteur d'écran natifs),
  histogramme, montants dessous ; la recherche part quand on lâche la poignée, ou 400 ms après la dernière flèche
  (sinon la poignée reculait quand l'adresse revenait en retard, vu en e2e). `RatingStars` : 5 étoiles, recliquer =
  toutes les notes. `FilterChips` au-dessus des résultats : filtres rapides (« Profil vérifié », « 4,5 et plus ») et
  filtres actifs avec ✕ (`lib/activeFilters.ts`) + « Tout effacer » ; pas de puce pour la catégorie imposée d'une
  page catégorie (`lockedCategory`).
- **App** (`SearchFiltersSheet`, `FilterViews`) : les sous-écrans deviennent des sections repliables (même
  en-tête « Nom, valeur » pour VoiceOver, état `expanded`) ; `BudgetSlider` à deux poignées (on attrape la plus
  proche ; deux réglages « Budget minimum / maximum » au lecteur d'écran) ; étoiles ; `budget-min` ajouté aux
  paramètres de l'écran (`useSearchFilters.ts` : **à compléter à chaque nouveau filtre**).
- **Tests** : common (`budgetRange`, `searchParams`, `mocks/search`), site (`activeFilters.test.ts`,
  `SearchPage.test.tsx` +5), app (`filters.test.tsx` +3, `search.test.tsx`, `english.test.tsx`), e2e
  `search-results.spec.ts` (+1 parcours ordinateur ; panneau téléphone adapté). Les tests SQL et Supabase n'ont pas
  pu tourner en local (Docker arrêté) : la CI les joue.
- **Questions** : n° 73 (filtres reportés) et n° 74 (choix d'ergonomie à confirmer). Prochaine étape : PR 2
  (sous-catégories multiples et langues), après validation de Mouss.

## Site : menu Hamburger connecté réorganisé (08/12/2026)

Demande de Mouss : le menu latéral d'un compte connecté (`SignedInMenu`, `HamburgerMenu.tsx`), de haut en bas.
Branche `feat/v2-menu-hamburger-connecte`. Le menu visiteur ne change pas.

- **Recherche** (remplace « Accueil », `/`), **Favoris**, **Événements**, **Profil** (« Mon compte »,
  `PROFILE_URL`) ; séparateur ; **Notifications** (la rubrique de « Mon compte »), **Langue** (déplie
  l'information « français seulement », le même panneau `LanguagePanel` que le menu visiteur) ; **tout en bas
  du menu** (retour de Mouss) : séparateur ; **Se déconnecter**, texte et icône en rouge (`text-destructive`, token `--destructive` du thème), toujours avec la
  confirmation (`ConfirmDialog`). Une icône Lucide devant chaque entrée.
- **Retiré** : « Prestataires » et la liste des catégories (hors de la liste demandée), et la partie « visiteur »
  du menu latéral (jamais affichée : un visiteur a le menu déroulant). `loginUrl` ne sert plus : retiré de la navbar.
- **Séparateurs** : pas de composant `Separator` de shadcn dans le projet ; le style de `DropdownMenuSeparator`
  (`SEPARATOR`, `role="separator"`), le même dans les deux menus.
- **Tests** : `HamburgerMenu.test.tsx` (ordre exact avec séparateurs, adresses, rouge, Langue, Profil, confirmation) ;
  `Navbar.test.tsx` adapté. `EventsPages.test.tsx` : les tests du détail attendent désormais les catégories
  (`showWedding`) ; ils profitaient sans le savoir des catégories chargées par l'ancien menu. e2e
  `hamburger-menu.spec.ts` (ordinateur et téléphone : ordre, séparateurs de 1 px, rouge du thème pour le texte et
  l'icône, confirmation).

## V2 : fiche prestataire du site sur téléphone, comme l'app (07/12/2026)

Demande de Mouss (user story, site seulement, moins de 768 px). Branche `feat/v2-fiche-prestataire-mobile`.
**Pas encore commitée** (validation de Mouss d'abord). Tablette et ordinateur : inchangés.

- **Plus de navbar sur la fiche** (téléphone) : l'en-tête de la fiche la remplace et le demande par
  `useHidePhoneNavbar` (`stores/phoneNavbar.ts`, même principe que `useOverlayNavbar`) : seulement quand il est
  affiché, donc chargement, erreur et 404 gardent la navbar. **Décision de Mouss** : les autres pages sans onglets
  (demande de devis, conversation, événement, espace pro, admin) **gardent la navbar** pour l'instant (sinon, plus
  aucune navigation) ; à leur donner un en-tête propre plus tard.
- **`ProviderMobileHeader`** (fixe, zone de sécurité du haut) : Retour (page précédente, sinon l'accueil), Partager
  (Web Share API, sinon lien copié + toast : `lib/shareProvider.ts`, il n'y avait pas de partage sur le site),
  Favoris (le `FavoriteButton` existant) ; boutons ronds clairs de 44 px. Transparent en haut, fond crème flouté
  - bordure + ombre légère après 40 px (`useScrolledPast`, fondu 250 ms, calque derrière les boutons : aucun saut).
- **`ProviderStickyTitle`** : le nom au centre dès que le h1 passe sous l'en-tête (`useInView`, un
  `IntersectionObserver` sur le vrai h1, marge de 64 px), fondu + 5 px, 200 ms ; coupé par « … » ; caché aux
  lecteurs d'écran (le h1 reste le titre).
- **`ProviderMobileFooter`** (fixe, zone de sécurité du bas) : « À partir de » + prix (sinon « Tarif » / « Sur
  devis ») à gauche, « Demander un devis » (bouton orange, le formulaire de devis existant) à droite. Sa place est
  réservée sous la page (`body:has([data-provider-footer])`, `index.css`).
- **Onglets collants** (retour de Mouss) : sur téléphone, la barre Présentation / Prestations / Galerie / Avis
  reste à l'écran, collée sous l'en-tête ; une fois collée (`useStuck`, un repère observé par
  `IntersectionObserver`), elle s'étire sur toute la largeur (bords droits, fond flouté, ombre légère) en 250 ms ;
  rien d'animé avec « réduire les animations ». Ordinateur inchangé.
- **Pas de doublon** : sur téléphone, le cœur et « Contacter le prestataire » posés sur la photo sont masqués (ils
  sont dans l'en-tête et le pied). Contenu et ordre des sections inchangés.
- **Tests** : `ProviderMobile.test.tsx` (9 : boutons, onglets collés sur toute la largeur, navbar demandée puis rendue, fond à 40 px, nom piloté par
  un faux `IntersectionObserver`, partage natif, lien copié, Retour ×2, pied) ; `ProviderProfilePage.test.tsx` et
  `MobileTabBar.test.tsx` adaptés (+1 : une fiche inconnue garde la navbar) ; e2e `provider-profile-mobile.spec.ts`
  (360 / 375 / 390 / 430 px : transparent puis opaque, nom au centre sans toucher les boutons, pied collé en bas,
  fin de page visible, pas de débordement ; Retour ; devis ; ordinateur inchangé). `auth-modal` et
  `hamburger-menu` passent sur téléphone par une fiche inconnue (une page qui garde la navbar) ;
  `provider-profile` et `discover` adaptés. Testé sous Chromium (Pixel 7) ; Safari iOS non testé.

## Site : l'avatar mène directement au profil (07/12/2026)

Demande de Mouss : le bouton de profil (avatar), juste à côté du Hamburger, ouvre **immédiatement** le profil, sans
menu. Nouveau composant `ProfileLink.tsx` : un lien vers « Mon compte » (`/espace/compte`), même rond de 44 px,
nom accessible « Profil de <prénom> ». Il remplace `UserMenu variant="icon"` sur le site, l'espace client et l'espace
pro ; `UserMenu` (le menu déroulant) ne reste que dans le back-office (variante `icon` supprimée).

- Ce qui n'est plus dans la barre hors back-office : le lien « Administration » et « Réinitialiser les données de
  démo » (question n° 72). L'espace pro reste accessible par « Passer en mode prestataire » ; la déconnexion par le
  Hamburger (avec confirmation) et « Mon compte ».
- Tests : `Navbar.test.tsx` (l'avatar mène à `/espace/compte`, sans menu ; lien dans l'espace pro),
  `auth.test.tsx` (le menu du compte testé dans le back-office), `AuthModal.test.tsx` ; e2e
  `hamburger-menu.spec.ts` (+1, ordinateur et téléphone), `auth.spec.ts` (déconnexion par le Hamburger sur
  ordinateur ; menu du compte testé avec l'admin), `auth-modal.spec.ts`.

## Site : menu Hamburger connecté, « Se déconnecter » (07/12/2026)

Demande de Mouss : dans le menu Hamburger d'un compte connecté (`HamburgerMenu.tsx`, menu latéral) :

- **« Notre mission » retirée** de la liste des pages (la page `/comment-ca-marche` reste dans le pied de page).
- **« Mon espace » remplacé par « Se déconnecter »** (icône Lucide `LogOut`, bouton contour) : le menu se ferme
  et une **confirmation** s'ouvre (`ConfirmDialog`, la même que « Déconnexion » dans « Mon compte » ; focus sur
  « Annuler »). Confirmer passe par `/deconnexion` : session fermée, retour à l'accueil. Le raccourci « dernier espace
  utilisé » (`lastSpace`) n'est plus utilisé par ce menu (le store le garde pour l'instant).
- Les espaces s'ouvrent depuis le **bouton de profil** (avatar, `UserMenu`) : « Mon espace client » mène à
  `/espace/demandes` (déjà le cas, vérifié par un test).
- Tests : `HamburgerMenu.test.tsx` (+2 : « Annuler » garde la session, déconnexion après confirmation), `Navbar.test.tsx` et `auth.test.tsx` adaptés
  (l'ancien test du raccourci « Mon espace » devient « le profil mène à l'espace client ») ; e2e
  `hamburger-menu.spec.ts` (+1, ordinateur et téléphone).

## App mobile et site sur téléphone : barre de recherche compacte façon Airbnb (07/12/2026)

Demande de Mouss (user story, périmètre `apps/mobile` seul) : pendant une recherche (état « résultats »), la pilule
laisse place à une barre compacte. Branche `feat/mobile-recherche-compacte`. **Pas encore commitée** (validation de
Mouss d'abord).

- **Barre** (`features/search/CompactSearchHeader.tsx`) : flèche retour à gauche (quitte la recherche, même action que
  l'ancienne flèche), pilule centrale sur deux lignes (« Rechercher » / « Recherche en cours », puis le résumé
  « Traiteur & boissons · Paris · 29 nov. · 150 invités », ou « Une inspiration, un prestataire… » sans critère ;
  toucher la pilule rouvre la recherche plein écran), bouton Filtres rond à droite (pastille du nombre actif, inchangé).
- **Résumé** : `useSearchSummary` renvoie aussi `compactTitle` et `compactHint` ; seuls les critères renseignés, dans
  l'ordre quoi · où · quand · invités, date courte sans le jour (« 29 nov. »). Texte trop long : coupé par « … ».
  La pilule de l'accueil ne change pas.
- **Tailles** : pilule de 68 px de haut au moins ; retour 48 px et filtres 52 px, resserrés sous 380 px de large
  (44 et 48 px, marges réduites). Zones de sécurité : la barre reste sous `insets.top`, comme la pilule.
- **Animation** (Animated, 260 ms, sans rebond) : la pilule apparaît en se resserrant (0,96 → 1), la flèche arrive de
  la gauche, le résumé monte légèrement ; rien avec « Réduire les animations ».
- **i18n** : `search.compactTitle`, `search.compactTitleActive`, `search.compactHintEmpty` (fr et en).
- **Tests** : `CompactSearchHeader.test.tsx` (8 : sans critère, catégorie + ville, tous les critères, un seul critère,
  texte libre, actions, sans Filtres, petit écran 360 px) ; `search.test.tsx`, `searchHome.test.tsx` et
  `english.test.tsx` adaptés aux nouveaux noms accessibles.

- **Site, même chose sur téléphone** (demande de Mouss, < 768 px) : la recherche du haut des résultats
  (`ResultsSearchBar`, pages `/recherche` et catégorie) devient la même barre. Flèche « Quitter la recherche » →
  accueil ; pilule = nouveau déclencheur `compact` de `MobileSearch` (le plein écran par étapes, inchangé) ; résumé
  calculé depuis l'adresse par `lib/compactSummary.ts` (textes en français en dur, comme le reste du site) ;
  bouton Filtres rond qui ouvre le **même** panneau (le bouton « Filtres » de la barre d'outils reste sur tablette
  seulement ; le focus revient au bouton rond à la fermeture). Animation Motion 260 ms, rien avec « réduire les
  animations ». Tablette et ordinateur : inchangés.
  - Tests : `compactSummary.test.ts` (5) ; `SearchPage.test.tsx` (+4 : sans critère, résumé, ouverture de la
    recherche et des filtres avec retour du focus, flèche vers l'accueil) ; e2e `search-results.spec.ts` (barre en
    360 / 390 / 430 px sans débordement, ouverture, retour) et parcours mobiles adaptés au nouveau libellé.

## V2 : modal « Se connecter ou s'inscrire » (06/12/2026)

User story de Mouss, avec maquette. Branche `feat/v2-modal-connexion` (depuis `dev`). **Pas encore commitée**
(validation de Mouss d'abord). Mesures et écarts : [`docs/auth-modal-validation.md`](../docs/auth-modal-validation.md).

- **Ouverture** : l'icône Profil (visiteur) et « Se connecter ou s'inscrire » du menu Hamburger ouvrent la **même**
  modal, sans changer de page. Un store (`stores/authModal.ts`, `openAuthModal()`) et une seule modal montée dans
  `RootRoute`, **téléchargée à sa première ouverture** (`lazy`). Les pages `/connexion`, `/inscription` et
  `/mot-de-passe-oublie` restent (pages protégées, onglet Profil du téléphone, liens « comptes de test » et
  « Mot de passe oublié ? »).
- **`AuthModal`** (`features/auth/components/`) : Radix Dialog (croix, Échap, clic à côté, focus gardé puis rendu au
  bouton d'ouverture, défilement bloqué), Motion (240 ms, 0,96 → 1, « réduire les animations » respecté). Onglets
  Radix Tabs, fond actif qui glisse. Symbole seul : nouvelle variante `Logo variant="symbol"`
  (`public/wenzee-symbole.svg`, copie exacte du fichier de la marque déjà utilisé par l'app).
- **Formulaires** (`AuthModalForms.tsx`) : mêmes hooks et schémas que les pages (`useSignIn`, `useSignUp`,
  `useVerifyOtp`, `useResendOtp`), mêmes champs (`AuthInput`, `PasswordInput`, `PasswordRules`). Inscription : prénom,
  e-mail, mot de passe, **confirmation** (`signUpWithConfirmFormSchema`, nouveau dans `@afro/common`), conditions,
  puis le code à 6 chiffres. Les deux formulaires vivent au-dessus des onglets : rien n'est perdu en changeant
  d'onglet, l'e-mail passe de l'un à l'autre.
- **Après la connexion** (choix de Mouss) : la modal se ferme, on **reste sur la page**, toast « Bienvenue, … ! ».
  `useStartSession({ stayOnPage: true })` (sorti de `useCompleteSignIn`) recharge les données en arrière-plan au lieu
  de vider le cache (la page affichée garderait sinon des requêtes sans données).
- **Choix de Mouss** : pas de champ « Nom » (n° 68), pas de « Se souvenir de moi » (n° 69), un lien discret vers les
  comptes de démo. Apple absent car pas encore branché (n° 70, `SocialButtons availableOnly`). Bouton principal terre
  (n° 71).
- **Tests** :
  - unitaires : `authForms.test.ts` (+3, confirmation), `authModal.test.ts` (4) ;
  - fonctionnels : `AuthModal.test.tsx` (12 : maquette, œil, croix + focus + défilement bloqué, Échap, clic à côté,
    validation et erreur serveur, connexion sur place, onglets sans perte, validation de l'inscription, inscription
    complète, e-mail déjà pris, mot de passe oublié) ; `Navbar`, `HamburgerMenu`, `auth`, `AuthPages` adaptés ;
  - e2e : nouveau `auth-modal.spec.ts` (dimensions et centrage, fermetures et focus, défilement bloqué et clavier
    piégé, Hamburger, onglets, connexion sur place, animations réduites, axe) ; `auth`, `hamburger-menu` adaptés.
- Vérifié : format, lint, types, build, tests (web 411, common 557), Playwright 205 + 29 ignorés.
- Report mobile : M-9 (confirmation du mot de passe à l'inscription).

## V2 : l'accueil devient un feed de découverte (06/12/2026)

Demande de Mouss : l'accueil sur ordinateur devient un feed de photos façon Pinterest Explore / Behance, sans hero.
Branche `feat/v2-feed-accueil` (depuis `dev`). **Pas encore commitée** (validation de Mouss d'abord). Mesures et
captures (locales) : [`docs/feed-accueil-validation.md`](../docs/feed-accueil-validation.md).

- **4 zones** : navbar V2 (inchangée ; plus transparente sur l'accueil), la **recherche guidée d'origine**
  (`SearchBar` : « Quoi ? / Où ? / Quand ? », et sa version compacte dans la navbar une fois sortie de l'écran ;
  gardée telle quelle à la demande de Mouss), filtres collants (`FeedCategoryFilters`), grille (`MasonryFeed`,
  `MasonryCard`). Code dans `apps/web/src/features/home/`, page `features/search/pages/HomePage.tsx`.
- **Cartes** (retours de Mouss) : nom, catégorie, ville et note **toujours affichés** en bas de la photo (voile
  dégradé) ; le **cœur seulement une fois connecté**. Les panneaux de la recherche s'ouvrent **par-dessus** les filtres
  collants (recherche au niveau `z-[35]`, entre les filtres `z-30` et la navbar `z-40`).
  La recherche compacte de la navbar se déplie **par-dessus** la page quand la barre est collante (avant, elle poussait
  la page et se refermait aussitôt ; en plus : focus sans défilement, pas d'animation de hauteur par Motion).
- **Transition carte → fiche** : View Transitions (`<Link viewTransition>`), la photo de la carte s'agrandit jusqu'à la
  couverture de la fiche (`PROVIDER_COVER_TRANSITION`, `src/lib/viewTransitions.ts`, styles dans `index.css`) ;
  « Retour » la rejoue à l'envers ; fiche préchargée au survol ou au focus (`usePrefetchProvider`, `@afro/common`).
  Sans View Transitions dans le navigateur : navigation normale ; « réduire les animations » : aucune animation.
- **Données** : la recherche existante (`useInfiniteProviderSearch`, pages de 24, défilement infini), une photo par
  prestataire (sa couverture). Chaque pilule devient un filtre de recherche (`q` pour Mariage / Anniversaire /
  Baptême, `category` pour les familles) ; « Autres prestations » = familles sans pilule, triées côté écran.
  Filtre gardé dans l'adresse (`/?filtre=mariage`).
- **Masonry** : colonnes de même largeur, chaque photo dans la colonne la moins haute, calculé depuis le format
  (3/4, 2/3, 1/1, 4/3, déduit de l'identifiant) : pas de mesure du DOM, pas de saut de mise en page, les pages
  suivantes ne déplacent rien. 2 / 3 / 4 / 5 colonnes (téléphone / 768 / 1280 / 1800 px).
- **Transition de filtre** (Motion, déjà installé) : l'ancien feed s'estompe pendant le chargement, sort en fondu
  (180 ms), puis les nouvelles cartes entrent une à une (opacité, +18 px, échelle 0,97 → 1 ; 340 ms ; 50 ms d'écart ;
  sans rebond), seulement à l'écran (`whileInView`). Loin dans le feed, la page remonte en douceur à son début.
  « Réduire les animations » : remplacement direct.
- **Retiré** (code mort) : hero, mosaïque des catégories, « à la une », « Deux façons d'utiliser Wenzee »,
  « Pourquoi Wenzee », et leurs tests (unitaires et e2e). « Comment ça marche » reste sur `/comment-ca-marche`.
- **Questions** : n° 48 tranchée ; nouvelles n° 66 (un vrai flux de réalisations demanderait une opération API) et
  n° 67 (photos de démo picsum, pas des événements afro).
- **Tests** :
  - unitaires : `feedFilters.test.ts` (10), `masonry.test.ts` (13) ;
  - fonctionnels : `HomePage.test.tsx` (15 : affichage, formats, filtres Traiteur / Mariage / Autres / Tout, adresse,
    infos sur la carte, navigation, cœur absent sans compte, favoris connecté, recherche guidée, vide, erreur) ; tests de la navbar, des onglets, de la connexion, de la
    recherche guidée et de « Comment ça marche » adaptés ;
  - e2e : `home.spec.ts` réécrit (filtres, transition, retour, cœur selon la connexion, infos sans survol, recherche
    guidée et ses panneaux au-dessus des filtres, recherche compacte de la navbar, transition carte → fiche, animations réduites, 3 / 4 / 5 colonnes en 1024, 1440 et 1920, filtres collants, remontée douce) ;
    `guided-search` (la pilule n'a plus besoin de faire défiler la page), `header-scroll`, `how-it-works`, `a11y`
    adaptés ; `hero`, `explore`, `featured`, `user-types`, `why-wenzee`
    supprimés.

## V2 : barre d'onglets du site identique à l'app (06/12/2026)

Demande de Mouss : l'app mobile est la référence ; sur téléphone, le site reproduit exactement sa barre du bas.
Branche `feat/v2-barre-onglets` (depuis `dev`), PR vers `dev`. Captures côte à côte prises en local (pas dans le dépôt).

- **Valeurs partagées** : `packages/common/src/utils/tabBar.ts`.
  - Contenu : `CLIENT_TABS` (ordre, clés de traduction, adresses du site), `TAB_BAR_SIZE`, `TAB_BAR_SPACE` (106),
    `TAB_BAR_SCROLL` (40 px, 8 px), `scrollDecision`, `TAB_BAR_ANIMATION` (450 ms, `cubic-bezier(0.65, 0, 0.35, 1)`,
    fondus), `TAB_BAR_GLASS` (clair, sombre, pro), `TAB_BAR_BADGE`, `badgeLabel`.
  - **L'app les lit** (choix de Mouss : imports seulement, aucun changement de comportement) : `GlassTabBar`,
    `useCollapseOnScroll` (`scrollDecision` ré-exporté), `ClientTabsLayout` (ordre des onglets).
- **Site** :
  - `MobileTabBar.tsx` réécrit avec Motion : verre à **45 %** comme l'app (choix de Mouss) ; **rétraction en rond**
    de 60 px en descendant ; une seule progression 0 → 1 pilote la largeur, la hauteur et les fondus, comme
    `Animated` dans l'app ; toucher le rond, remonter ou changer d'onglet la redéplie ; pastille aussi dans le rond ;
    `useReducedMotion` : pas de mouvement ;
  - `useTabBarCollapse` : le défilement de la fenêtre, avec les mêmes seuils que l'app ;
  - `usePrefersDark` : la barre suit le **thème du téléphone** (choix de Mouss ; le reste du site reste clair) ;
  - place réservée en bas des pages : `--tab-bar-space` (= `TAB_BAR_SPACE`) + `env(safe-area-inset-bottom)` ;
    `viewport-fit=cover` ajouté dans `index.html`, sans quoi la zone de sécurité vaut 0 sur iPhone.
- **Accessibilité** : `a11y.spec.ts` audite la barre à part, sans la règle de contraste, car le contraste de ses
  libellés dépend de ce qui passe derrière le verre (comme dans l'app).
- **Écarts impossibles à reproduire sur le web** :
  - le flou d'iOS (`BlurView`) devient le flou CSS `backdrop-filter: blur(20px)`, proche mais pas identique au
    pixel ;
  - c'est la page qui défile, pas une liste par écran ;
  - les onglets sont des liens (`aria-current`) et non des `tab` ARIA, faute de panneaux d'onglets sur le web ;
  - le thème suit le téléphone, pas le réglage « Apparence » de l'app (le site n'en a pas).
- **Tests** :
  - unitaires : `tabBar.test.ts` (common, 9), `useTabBarCollapse.test.ts` (4), `MobileTabBar.test.tsx` complété ;
  - e2e : nouveau `tab-bar.spec.ts` (téléphone : rétraction et retour, rond, onglet actif, place en bas de page,
    animations réduites, thème sombre) ;
  - vérifié : lint, types, Prettier, tests (app mobile 461 inchangés), Playwright 196 + 22 ignorés.

## V2 : menu Hamburger des visiteurs et téléphone sans barre en haut (06/12/2026)

User story de Mouss (menu façon Airbnb, visiteur non connecté). Branche `feat/v2-menu-visiteur` (depuis `dev`,
après la PR #118), PR vers `dev`. Captures prises en local, pas dans le dépôt.

- **`HamburgerMenu.tsx`** (nouveau) : dépend de la session existante (`useSessionStore`).
  - **Visiteur** : menu déroulant blanc (Radix `DropdownMenu`, non modal), coins de 18 px, ombre légère, bordure
    discrète, 340 px sur ordinateur (largeur de l'écran moins 32 px sur téléphone), aligné à droite sous le bouton.
    **Exactement 3 entrées** (icônes Lucide, séparateurs fins) :
    - **Langue** (`Globe`) : le site n'existe qu'en français et n'a **pas de sélecteur de langue**. L'entrée déplie
      « Français ✓ : le site est disponible en français uniquement pour l'instant » (même message que « Mon compte »).
      Pas de faux choix.
    - **Devenir prestataire** (`Store`) → `/devenir-prestataire` (page existante).
    - **Se connecter ou s'inscrire** (`UserRound`) → `/connexion?retour=<page>` (l'inscription est proposée sur la
      page de connexion).
  - Fermeture au 2ᵉ clic, au clic extérieur et avec Échap ; flèches du clavier ; fondu + léger zoom (coupés par
    « réduire les animations »).
  - **Connecté** : l'ancien menu latéral, inchangé (`SignedInMenu`). La future variante connectée remplacera ce
    composant.
- **Téléphone (moins de 768 px), demande de Mouss** : plus de barre en haut là où la barre d'onglets du bas
  s'affiche (comme l'app). La barre du haut reste sur les pages sans onglets : fiche prestataire, conversation,
  pages d'un événement, espace pro, admin (`hasTabBar` dans `mobileTabs.ts`, partagé par la navbar et les onglets).
- **Conséquences à connaître** :
  - visiteur sur ordinateur : les pages du site (Favoris, Notre mission, catégories…) ne sont plus dans la navbar,
    seulement dans le pied de page et la recherche ;
  - connecté sur téléphone : le menu du compte est absent des pages à onglets. La déconnexion reste dans
    « Mon compte », mais le passage client → espace pro (« Mode pro », « Mon espace prestataire ») n'y est plus. Le
    lot V2-1a (comptes séparés) supprime de toute façon ce passage.
- Le panneau du hamburger s'ouvre sous la barre comme celui du compte : l'écart mesuré à l'ouverture (correctif
  arrivé sur `dev`) est sorti dans un hook partagé, `useBelowHeaderOffset`.
- Tests : `HamburgerMenu.test.tsx` (8) ; `MobileTabBar.test.tsx`, `Navbar.test.tsx`, `AuthPages.test.tsx` adaptés.
  E2E : nouveau `hamburger-menu.spec.ts` ; `auth`, `discover`, `favorites`, `guided-search`, `header-scroll`, `hero`
  adaptés au téléphone sans barre en haut. Vérifié : lint, types, Prettier, tests unitaires (web 380), Playwright
  190 + 17 ignorés (tests de la barre du haut, sur téléphone).

## V2 : nouvelle navbar du site (06/12/2026)

User story de Mouss : navbar minimaliste, modification **visuelle** seulement. Branche `feat/v2-navbar` (depuis `dev`),
PR vers `dev`. Pas de maquette fournie : faite d'après la description. Captures avant / après prises en local
(1440, 768, 390 px), pas dans le dépôt.

- **Barre pleine largeur** (`Navbar.tsx`) : **transparente** en haut de la page, **fond blanc** et ombre légère au
  défilement (demande de Mouss, après une première version flottante aux coins arrondis). Logo d'origine à gauche
  (`Logo` : version claire tant que la barre est transparente sur une photo, texte terre sinon), **Profil** et
  **Hamburger** à droite (blancs sur la photo), rien au centre (sauf la recherche compacte de l'accueil, déjà là).
  Compactage, disparition au défilement et fil de lecture gardés.
- **Choix de Mouss** :
  - les deux boutons gardent les comportements existants : Profil = menu du compte (connecté) ou « Se connecter » ;
    Hamburger = l'ancien menu du téléphone (pages, catégories, Se connecter / S'inscrire, Mon espace), maintenant à
    toutes les tailles ;
  - sur téléphone, la **barre d'onglets du bas de l'app** (`MobileTabBar.tsx`), car l'app n'a pas de barre en haut ;
  - toutes les pages sauf le back-office admin, qui garde sa barre brune.
- Écarts avec l'app, assumés : pas de rétractation en rond au défilement ; voile du verre à 95 % (au lieu de 45 %) pour
  le contraste AA des libellés en 10 px (audit axe).
- Plus de liens dans la barre (Accueil, Prestataires, Événements, Favoris, Notre mission) ni de boutons « Se connecter » /
  « S'inscrire » / « Mon espace » : tout passe par le hamburger. Boutons « Mode pro » / « Mode client » redessinés pour le
  fond blanc ; pas d'onglets du bas dans l'espace pro.
- Tests : `Navbar.test.tsx` réécrit (8), `MobileTabBar.test.tsx` (5, dont les libellés identiques à l'app), `Brand.test.tsx`
  et 4 tests qui visaient les anciens liens ; e2e `events`, `hero`, `favorites`, `header-scroll` adaptés. Vérifié : lint,
  types, Prettier, tests (web 372, common 545, mobile 461), Playwright 193 / 193.
- **CI rouge corrigée** : le e2e « le menu du compte s'ouvre… » échouait sur ordinateur (panneau à y = 80, barre à
  84 px). L'écart fixe de 16 px supposait une barre de 72 px, alors qu'elle fait 84 px en haut de page (64 à 84 px
  selon l'écran et le défilement). `UserMenu` (variante `icon`) mesure maintenant, à l'ouverture, la distance entre le
  rond et le bas de la `<header>` et ouvre le panneau 2 px en dessous.
- Constat hors périmètre : `/pro` déborde de 14 px à 768 px (liste « Demandes récentes » du tableau de bord), déjà
  avant cette PR.

## À faire : traduction anglaise du site (06/12/2026)

Documentation seulement, rien de codé. Constat sur `dev` : le **site n'est qu'en français**. Aucun composant de
`apps/web` n'utilise `i18next` (`useTranslation`), les textes des 174 composants `.tsx` sont écrits en dur, et la ligne
« Langue » de « Mon compte » (`AccountPreferences.tsx`) affiche « Français » sans sélecteur. Seule l'app mobile
parle anglais (lot M6b, #26). Décision du 24/11 : « app d'abord, site plus tard ». Mouss demande de l'ajouter aux
choses à faire (06/12/2026).

Piste : réutiliser `@afro/common/i18n` (`fr.ts`, `en.ts`, déjà typés et testés) avec `i18next` + `react-i18next`,
ajouter un vrai sélecteur de langue dans « Mon compte », puis reprendre les textes **page par page**, en petites
PR (accueil et recherche d'abord). Tests : pages clés affichées en anglais (fonctionnels) et clés complètes dans les
deux langues (déjà couvert par `i18n.test.ts`). À placer avec Mouss (avant ou après la V2 du site, qui refait la
mise en page : faire la traduction après éviterait de reprendre deux fois les mêmes textes). Question n° 65.

## Numéros de version avec Changesets (06/12/2026)

Demande de Mouss. Branche `claude/project-thread-1okk78` (depuis `dev`), PR vers `dev`. Outil :
[Changesets](https://changesets.dev) (`@changesets/cli` 3.1), en mode **fixed** : une seule version pour tous les
paquets `@afro/*`, alignée sur **0.1.0** (celle de `apps/mobile/app.json` ; les `package.json` étaient à `0.0.0`).

- `.changeset/config.json` : branche de base `dev`, paquets privés versionnés mais pas tagués par Changesets
  (`privatePackages.version: true`, `tag: false`), changelog par défaut.
- `scripts/sync-versions.mjs` recopie la version dans `app.json` (`expo.version`), `--check` vérifie l'alignement
  (CI) ; `scripts/release-notes.mjs` assemble les notes de release depuis les `CHANGELOG.md`. Fonctions pures dans
  `scripts/lib/versions.mjs`. Numéros de build : toujours EAS.
- Scripts : `pnpm changeset`, `pnpm release:version`, `pnpm versions:check`, `pnpm test:scripts`.
- Workflow `.github/workflows/release.yml` : à chaque push sur `main`, tag `vX.Y.Z` + release GitHub si la version
  est nouvelle. Il ne tourne qu'une fois arrivé sur `main` (prochaine mise en production → `v0.1.0`).
- CI : deux étapes en plus dans « Lint, types, tests, build » (versions alignées, tests des scripts).
- Tests : 11 tests unitaires (`scripts/lib/versions.test.mjs`) et 5 fonctionnels qui lancent les vrais scripts sur
  une copie temporaire (`scripts/versions-cli.test.mjs`), avec `node --test`. Vérifié aussi à la main : deux
  changesets d'essai → `changeset version` → 0.2.0 partout, `app.json` recopié, notes regroupées (puis annulé).
- Processus : `commandes.md` (« Versions et releases ») ; règle dans `conventions.md` ; questions n° 61 à 64.

## Vision V2 consignée (06/12/2026)

Documentation seulement, rien de codé. Nouvelle note [`v2-organisation-evenements.md`](v2-organisation-evenements.md),
inspirée de l'app Naya : le site refait sur le modèle de l'app mobile (arrivée sur la recherche, profil, événements),
la page d'un événement en onglets (prestataires, **invités**, **checklist**, **budget** avec jauges circulaires, **lien d'invitation**), la réponse des
invités sans compte (oui → ajouté et marqué présent ; non → nom barré, commentaire facultatif), et la décision de
Mouss d'avoir des **comptes séparés client / prestataire**. Découpage proposé V2-0 → V2-6, questions n° 48 à 60. Ajout : piste V2 ou V3 des événements culturels (battle,
soirée, concert, gala) et ce qui existe ailleurs (§ 9 de la note, question n° 60).
À faire après le back-end Supabase et la bêta.

## Tests Supabase : attendre les modèles d'emails (04/12/2026)

La CI « Back-end Supabase (base locale) » échouait au hasard (3 fois le 03/12, puis sur la PR #113 de mise en
production) : « Pas de code dans l'email ». Cause reproduite en local : au démarrage, le service d'authentification
télécharge nos modèles d'emails (`supabase/templates/`) auprès de Kong ; si Kong n'est pas encore prêt
(« connection refused »), il garde le modèle **par défaut** (un lien, sans code) pendant environ 10 secondes. Les
tests lancés dans cette fenêtre recevaient donc un email sans code.

Correctif : `packages/common/vitest.supabase.setup.ts` (globalSetup de `vitest.supabase.config.ts`) appelle
`waitForEmailTemplates` avant les tests. Un compte « sonde » s'inscrit (puis demande un mot de passe oublié)
jusqu'à recevoir un email avec un code ; la sonde et ses emails sont ensuite effacés. Vérifié en recréant la panne
(Kong arrêté pendant le redémarrage de l'authentification) : sans le correctif, échec ; avec, 280 tests sur 280.
Branche `claude/project-thread-uv9e5w`, PR vers `dev`.

Le même jour, vérification du site avant de le faire tester : `main` et `dev` construits comme sur Vercel,
19 pages et les parcours clés sans erreur sur ordinateur et téléphone. Lien public : la production
(https://afromarket-delta.vercel.app, mode démo) ; la preview `dev` est protégée par Vercel.

## Base staging : droits des rôles de l'API (03/12/2026)

Après le premier remplissage de wenzee-staging (13 migrations + données de démo), le site recevait
« permission denied for table categories ». Le projet a l'option « exposer automatiquement les nouvelles tables »
désactivée, alors que les migrations comptaient sur elle (elles ne font que retirer des droits). Nouvelle migration
en tête, `20261202200000_droits_api.sql` (droits par défaut de `postgres` sur `public`), et
`auto_expose_new_tables: false` en local pour que la CI teste la même chose. Staging remis à zéro puis rejoué
(migrations + démo). Branche `fix/staging-droits-api`, PR vers `dev`.

## Workflow « Base staging » par le pooler IPv4 (03/12/2026)

Premier lancement du workflow : échec « IPv6 is not supported ». Sur le plan gratuit, `db.<ref>.supabase.co` n'existe
qu'en IPv6, et GitHub n'a que l'IPv4. Le workflow se connecte maintenant par le _Session pooler_ (nouvelle variable
GitHub `SUPABASE_STAGING_POOLER_HOST`, mot de passe encodé et masqué dans les journaux). Branche `fix/staging-pooler`,
PR vers `dev`. La base staging était encore vide (diagnostic du 03/12/2026) : à remplir avec « données de démo »
après la fusion.

## App mobile : mise à jour corrective d'Expo (02/12/2026)

Demande de Mouss. Branche `chore/mobile-expo-58.1.1` (depuis `dev`), PR vers `dev`. `expo` 58.1.0 → 58.1.1,
`expo-router` 58.0.33 → 58.0.34, `@expo/metro-runtime` 58.0.17 → 58.0.18 ; `pnpm-lock.yaml` régénéré sur `dev` à jour.
Aucun changement de code. Vérifié : lint, types, tests (460 mobiles), build, assemblage Metro iOS (`expo export`).
Pas encore vu dans Expo Go sur téléphone.

## Back-end Supabase : stratégie validée (02/12/2026)

Mouss donne le feu vert au back-end (02/12) et valide la stratégie : [`conception/5-back-end-supabase.md`](conception/5-back-end-supabase.md).
Une deuxième implémentation de l'`ApiClient` (`createSupabaseApiClient`), écrans inchangés ; mocks gardés pour les
tests et la démo ; tests de contrat lancés sur les deux implémentations. Remplace le « lot 10 ».

| PR   | Sujet                                                                     | État        | PR   |
| ---- | ------------------------------------------------------------------------- | ----------- | ---- |
| S0   | Docs : stratégie, plan, questions ouvertes                                | ✅ fusionné | #93  |
| S1   | Socle : Supabase CLI, `supabase/`, CI avec Supabase local, client vide    | ✅ fusionné | #95  |
| S2   | Comptes et connexion (code à 6 chiffres), Mon compte, comptes de démo     | ✅ fusionné | #96  |
| S3   | Catalogue et recherche (lecture), seed de démo → SQL                      | ✅ fusionné | #98  |
| S4   | Espace prestataire : onboarding, profil, formules, photos, agenda         | ✅ fusionné | #99  |
| S5   | Demandes de devis et messagerie (Realtime)                                | ✅ fusionné | #100 |
| S6   | Devis et réservations (`accept_quote`, annulation), tableau de bord       | ✅ fusionné | #101 |
| S7   | Avis et signalements                                                      | ✅ fusionné | #102 |
| S8   | Planificateur d'événements                                                | ✅ fusionné | #103 |
| S9   | Admin                                                                     | ✅ fusionné | #104 |
| S10  | Compte : photo de profil, suppression RGPD                                | ✅ fusionné | #105 |
| S10b | Favoris en base (liés au compte, plus au navigateur)                      | ✅ fusionné | #106 |
| S11a | Base staging (déploiement), tâches de nuit `pg_cron`, Playwright Supabase | ✅ fusionné | #107 |
| S11b | L'app mobile sur Supabase (session dans le téléphone, photos)             | ✅ fusionné | #108 |
| S12  | Connexion Google                                                          | ✅ fusionné | #110 |

### S1 : socle (02/12/2026)

Branche `claude/project-thread-ys7n06`, PR vers `dev`. Rien ne change pour le site en ligne ni pour l'app
(toujours les mocks).

- **Supabase CLI** en dépendance du dépôt (`supabase` 3.5), `supabase init` → `supabase/config.jsonc`
  (`project_id` : `wenzee`). Scripts `db:start`, `db:stop`, `db:reset`, `db:test`, `test:supabase`
  (voir [`commandes.md`](commandes.md)).
- **Première migration** `20261202210000_socle.sql` : extension `unaccent` (recherche sans accents, S3) et fonction
  `ping()`. `seed.sql` vide (généré depuis le seed des mocks à partir de S3).
- **`@afro/common`** : `resolveApiMode`, entrée `@afro/common/supabase` (`createSupabase`,
  `createSupabaseApiClient`, `pingSupabase`, `withNotImplemented`). Dépendance `@supabase/supabase-js`.
- **Site** : `createAppApiClient` choisit mocks ou Supabase au démarrage ; supabase-js dans un fichier à part,
  téléchargé seulement en mode Supabase. `.env.example` documente les variables.
- **CI** : nouveau job « Back-end Supabase (base locale) » : démarre Supabase dans Docker, tests pgTAP, tests du client.
- Tests : `apiMode.test.ts` (3), `withNotImplemented.test.ts` (3), `apiClient.test.ts` du site (3) ;
  `supabase/tests/00_socle.test.sql` (3) ; `createSupabaseApiClient.supabase.test.ts` (3).

### S2 : comptes et connexion (02/12/2026)

Branche `claude/project-thread-ys7n06`, PR vers `dev`. Le site et l'app restent sur les mocks ; tout est testé
contre Supabase local.

- **Base** (`20261203090000_comptes.sql`) : table `profiles` (même clé que `auth.users`, colonnes de `userSchema`),
  créée par un trigger à chaque inscription (prénom lu dans les métadonnées), email recopié si il change. Règles
  d'accès : chacun lit et modifie **son** profil, et seulement prénom, nom, téléphone, ville, photo, préférences
  (pas les rôles, le statut ni l'email). Table `demo_accounts` (lisible par tous, vide en production).
- **Auth locale** (`config.jsonc`) : email à confirmer par **code à 6 chiffres** (modèles `supabase/templates/`),
  mot de passe de 8 caractères minimum, limite d'envoi d'emails relevée en local.
- **Seed** : `supabase/seed.sql` est **généré** depuis le seed des mocks (`pnpm db:seed-sql`,
  `mocks/seedSql.ts`) : les 47 comptes de démo, même mot de passe (`DEMO_PASSWORD`, déplacé dans
  `schemas/auth.ts`), identifiants uuid stables (`seedUuid`). Un test vérifie que le fichier est à jour.
- **Client** (`api/supabase/accounts.ts`) : connexion de démo, inscription + code, renvoi du code, connexion,
  déconnexion, mot de passe oublié (le code vérifié ouvre la session, puis le nouveau mot de passe), Mon compte,
  changement de mot de passe (vérifié en se reconnectant). Erreurs traduites avec les codes du faux serveur
  (`errors.ts`), lignes converties et validées par Zod (`mappers.ts`).
- **Nouvelle opération `signOut`** dans l'ApiClient (faux serveur : ne fait rien) ; hook `useServerSignOut`,
  appelé par `/deconnexion` (site), « Se déconnecter » et la suppression du compte (app).
- **Tests de contrat** (`api/contract/`) : 19 scénarios « comptes » joués contre le faux serveur
  (`accounts.mock.test.ts`) ET Supabase local (`accounts.supabase.test.ts`, codes lus dans la boîte mail locale
  Mailpit). + compte suspendu (Supabase). Tests SQL `01_comptes.test.sql` (11 : trigger, règles d'accès).
- **Reporté** : l'app mobile garde les mocks jusqu'à la bascule (S11), où l'on ajoutera supabase-js côté
  téléphone (session dans AsyncStorage) ; suppression du compte (RGPD) en S10.

### S3 : catalogue et recherche (02/12/2026)

Branche `claude/project-thread-ys7n06`, PR vers `dev`. Le site et l'app restent sur les mocks ; tout est testé
contre Supabase local.

- **Base** (`20261203100000_catalogue.sql`) : tables `categories`, `cultural_origins`, `provider_profiles`,
  `offerings`, `media`, `unavailabilities`, `reviews` (colonnes des schémas Zod). Écritures interdites à tous pour
  l'instant (S4 ouvrira l'espace pro, S7 les avis).
- **Ce que voit le public** : catégories et origines ; vue `public_providers` (prestataires **publiés**, sans SIRET
  ni motif de refus) ; formules actives et photos des publiés ; vue `public_reviews` (avis publiés, auteur en
  « prénom + initiale », « Compte supprimé » si supprimé). La table des prestataires, les dates bloquées (et leur
  motif) et les avis bruts ne sont pas lisibles directement.
- **Fonctions SQL** : `search_providers` (tous les filtres de la recherche, tri pertinence/note/prix, pagination,
  total), `provider_unavailable_dates` et `is_provider_available` (règle n° 3 : congés, réservations, capacité),
  `normalize_text` (recherche sans accents).
- **Seed** : `seed.sql` contient maintenant tout le catalogue de démo (58 catégories, 37 prestataires dont 33
  publiés, 59 formules, 138 avis, dates bloquées) ; dates relatives au jour du `db reset`.
- **Client** (`api/supabase/catalogue.ts`) : catégories, origines, prestataires à la une, recherche, fiche, jours
  indisponibles, avis.
- **Faux serveur** : à égalité de tri, l'ordre alphabétique départage (comme la recherche SQL), pour des résultats
  identiques.
- **Tests** : 16 scénarios « catalogue » joués contre le faux serveur ET Supabase ; **parité** sur Supabase :
  12 recherches (filtres, tris, pages) donnent exactement les mêmes prestataires dans le même ordre que le faux
  serveur, mêmes jours indisponibles pour chaque prestataire publié sur 90 jours. Tests SQL
  `02_catalogue.test.sql` (14 : ce que le public voit ou non, écritures interdites).

### S4 : espace prestataire (02/12/2026)

Branche `claude/project-thread-ys7n06`, PR vers `dev`. Le site et l'app restent sur les mocks ; tout est testé
contre Supabase local.

- **Base** (`20261203110000_espace_pro.sql`) : le prestataire connecté modifie **son** profil (seulement les
  champs du formulaire : pas le statut, le badge, la note ni le prix « à partir de »), ses formules, ses photos et
  ses dates bloquées à la main. Règles d'accès (RLS) avec `my_provider_id()`.
- **Fonctions SQL** : `start_provider_onboarding` (brouillon + rôle prestataire, règle n° 1),
  `submit_my_provider_profile` (règle n° 2, mêmes messages que `getMissingProfileRequirements`),
  `set_my_provider_paused`.
- **Triggers** : prix « à partir de » recalculé à chaque formule (comme `computePriceFrom`), première photo en
  couverture (la suivante la remplace), photos rangées à la suite (20 maximum), adresse (slug) qui suit le nom
  d'un brouillon, date passée ou déjà bloquée refusée.
- **Photos** : dossier public `provider-media` dans Supabase Storage, un sous-dossier par prestataire (lui seul
  peut y déposer ou supprimer). Une photo choisie sur l'appareil (data URL) y est envoyée ; une adresse web
  (exemples) est gardée telle quelle.
- **Erreurs métier** : une fonction SQL lève le message pour l'utilisateur avec `hint = '<statut>:<code>'`
  (ex. `409:gallery_full`) ; `fromDbError` en fait la même `ApiError` que le faux serveur.
- **Client** (`api/supabase/myProvider.ts`) : les 13 opérations du profil prestataire et de l'agenda.
- **Tests** : 18 scénarios « espace prestataire » joués contre le faux serveur ET Supabase (comptes neufs ;
  le prestataire de démo est remis en état après pause et dates bloquées). Tests SQL `03_espace_pro.test.sql`
  (16 : ce que le prestataire peut modifier ou non, chez lui et chez les autres, Storage compris).
- **Reporté à S11** : l'envoi de photo depuis l'app mobile (fait en S11b).

### S5 : demandes de devis et messagerie (03/12/2026)

Branche `claude/project-thread-ys7n06`, PR vers `dev`. Le site et l'app restent sur les mocks ; tout est testé
contre Supabase local.

- **Base** (`20261203120000_demandes_messagerie.sql`) : tables `quote_requests`, `conversations`, `messages`.
  Chacun lit SES demandes (client ou prestataire), SES conversations et leurs messages ; aucune écriture directe.
- **Fonctions SQL** : `create_quote_request` (règles n° 3 et 4, mêmes refus que `canSendQuoteRequest`, crée la
  conversation et son premier message), `decline_quote_request`, `cancel_quote_request`, `send_message` (conversation
  fermée si la demande est close ; une réponse du prestataire relance le délai de 7 jours),
  `mark_conversation_read`, `expire_stale_quote_requests` (appelée avant chaque lecture des demandes, comme le faux
  serveur ; tâche planifiée en S11). Fonction interne `post_message` : masquage et compteurs de non-lus.
- **Masquage (règle n° 7)** dans la base : `mask_contact_details`, mêmes expressions que `rules/contactMasking.ts`
  (un test compare les deux sur des exemples). Tant qu'il n'y a pas de réservations (S6), on masque toujours.
- **Vues prêtes à afficher** : `my_quote_requests` et `my_conversations` (prestataire, autre personne en « prénom +
  initiale », dernier message, non-lus de mon côté).
- **Temps réel** : nouvelle opération `subscribeToMessaging(onChange)` dans l'ApiClient. Supabase prévient à chaque
  message ajouté ou lu (Realtime, filtré par les règles d'accès) ; le faux serveur renvoie `null` et les écrans
  gardent le rafraîchissement toutes les 7 s. Hook `useMessagingLive` (utilisé par `useConversations` et
  `useMessages`).
- **Seed** : demandes, conversations et messages de démo ajoutés à `seed.sql`.
- **Tests** : 12 scénarios « demandes et messagerie » joués contre le faux serveur ET Supabase ; sur Supabase :
  masquage identique au code TypeScript (8 exemples), expiration à 7 jours, message reçu en direct. Tests SQL
  `04_demandes_messagerie.test.sql` (14). Test du hook `useMessagingLive` (site).
- **Reporté à S6** : devis et réservation dans le détail d'une demande (`quotes`, `booking`, `latestQuote` vides
  d'ici là), levée du masquage après une réservation confirmée. Signalements (`createReport`) en S7.

### S6 : devis et réservations (03/12/2026)

Branche `claude/project-thread-ys7n06`, PR vers `dev`. Le site et l'app restent sur les mocks ; tout est testé
contre Supabase local.

- **Base** (`20261203130000_devis_reservations.sql`) : tables `quotes`, `quote_lines`, `bookings` ; clés étrangères
  des dates bloquées et des avis vers les réservations (annoncées en S3). Lecture par le client et le prestataire
  concernés seulement, aucune écriture directe.
- **Fonctions SQL** : `create_quote` (total recalculé par la base, nouvelle version qui remplace la précédente),
  `accept_quote` (règle n° 5 : réservation + date bloquée + autres versions remplacées + demande acceptée + message,
  en une seule transaction, profil du prestataire verrouillé pour éviter deux réservations sur la dernière place),
  `decline_quote`, `cancel_booking` (règle n° 9 : remboursement annoncé selon la politique, date libérée),
  `complete_past_bookings` (avant chaque lecture, comme le faux serveur ; tâche planifiée en S11).
- **Règle n° 7** : le masquage s'arrête dès qu'une réservation est confirmée (`should_mask_contact_details`).
- **Messages identiques au faux serveur** : `format_price` reproduit `formatPrice` (espaces insécables comprises),
  `cancellation_refund_percent` reproduit `computeCancellationRefund` (tests de comparaison).
- **Vues** : `my_bookings` (réservation, prestataire, client, avis) ; `my_quote_requests` gagne le dernier devis.
- **Client** (`api/supabase/bookings.ts`) : devis, acceptation, refus, réservations, annulation, tableau de bord ;
  le détail d'une demande montre maintenant ses devis et sa réservation.
- **Seed** : devis, lignes et réservations de démo ; ordre des insertions revu pour les clés étrangères.
- **Tests** : 10 scénarios « devis et réservations » joués contre le faux serveur ET Supabase ; sur Supabase :
  `format_price` (9 montants) et remboursements (72 cas) identiques au TypeScript. Tests SQL
  `05_devis_reservations.test.sql` (13) ; `03_espace_pro` ne dépend plus du nombre de réservations.

### S7 : avis et signalements (03/12/2026)

Branche `claude/project-thread-ys7n06`, PR vers `dev`. Le site et l'app restent sur les mocks ; tout est testé
contre Supabase local.

- **Base** (`20261203140000_avis_signalements.sql`) :
  - **Règle n° 8** : un trigger recalcule `rating_average` (moyenne des avis publiés, au dixième) et
    `rating_count` à chaque avis créé, supprimé, ou dont la note ou le statut change (un avis masqué par l'admin
    ne compte plus).
  - **Règle n° 6** : `create_review` refuse comme `canReviewBooking` (pas ta réservation, pas encore terminée,
    déjà notée). Aucune écriture directe dans `reviews`.
  - `reply_to_review` : une seule réponse publique, par le prestataire concerné.
  - Lecture de la table `reviews` : l'auteur et le prestataire concerné. Vue `my_received_reviews` (avis reçus,
    masqués compris, avec l'auteur).
  - Table `reports` : chacun signale en son nom (l'auteur est rempli par la base) et relit ses signalements ;
    le traitement est réservé à l'admin (S9).
- **Client** (`api/supabase/reviews.ts`) : `createReview`, `replyToReview`, `listMyReviews`, `createReport`.
- **Seed** : les signalements de démo.
- **Tests** : 5 scénarios « avis et signalements » joués contre le faux serveur ET Supabase. Le harnais sait
  maintenant « faire passer » une réservation (`backdateBooking`) et supprimer un avis de test (`deleteReview`),
  pour que la note de démo ne bouge pas. Tests SQL `06_avis_signalements.test.sql` (17).

### S8 : planificateur d'événements (03/12/2026)

Branche `claude/project-thread-ys7n06`, PR vers `dev`. Le site et l'app restent sur les mocks ; tout est testé
contre Supabase local.

- **Base** (`20261203150000_evenements.sql`) :
  - Tables `events` (suppression « douce » avec `deleted_at`, restaurable) et `event_providers` (un prestataire
    au plus une fois par événement, demande de devis liée, « retenu »).
  - Le client gère ses événements directement (droits par ligne) ; personne d'autre ne les voit, pas même les
    prestataires qui y figurent. Date passée refusée par la base (422 `date_in_past`).
  - Ajouter un prestataire : publié, pas le sien, pas deux fois (trigger, mêmes codes que le faux serveur).
  - `request_event_quote` : vérifie le statut (« Ajouté » ou « Sans suite ») puis crée une vraie demande avec
    `create_quote_request` (mêmes règles que C1) et la lie au prestataire, en une transaction.
  - `set_event_provider_retained` : retenir exige un devis reçu, et plus une fois le devis accepté.
  - `event_provider_status` reproduit `computeEventProviderStatus` (test de comparaison sur les 14 cas).
  - Vue `my_events` : l'événement, ses prestataires (lien, statut de la demande, carte).
- **Client** (`api/supabase/events.ts`) : les 10 opérations. Les statuts et compteurs sont calculés avec les
  règles TypeScript (`computeEventStatus`, `countEventProviders`) ; le type, le budget et le message de la
  demande aussi (`toQuoteEventType`, `budgetRangeOf`, `buildEventQuoteMessage`).
- **Seed** : les deux événements de démo d'Aïssatou et leurs prestataires.
- **Tests** : 7 scénarios « événements » joués contre le faux serveur ET Supabase. Tests SQL
  `07_evenements.test.sql` (18).
- **Pas encore** : les événements supprimés ne sont jamais effacés pour de bon (comme le faux serveur) ; une
  purge pourra venir avec `pg_cron` (S11).

### S9 : administration (03/12/2026)

Branche `claude/project-thread-ys7n06`, PR vers `dev`. Le site et l'app restent sur les mocks ; tout est testé
contre Supabase local.

- **Base** (`20261203160000_admin.sql`) :
  - `is_admin()` (compte admin **actif**) ; les fonctions d'admin répondent 401 sans session, 403 sinon.
  - Journal `moderation_actions` : écrit seulement par les fonctions d'admin, lu par les admins, jamais modifié.
  - Lecture : des règles d'accès dédiées laissent les admins lire comptes, profils, formules, photos, avis et
    signalements. Les **messages restent privés** : l'admin ne lit que ceux qui ont été signalés.
  - Décisions : `admin_moderate_provider` (A2 : valider, demander des corrections, refuser ; badge « Pro vérifié »
    seulement avec un SIRET), `admin_resolve_report` (A3 : classer, masquer le contenu selon son type, suspendre
    son auteur), `admin_set_user_status` (A4 : suspendre, bannir, réactiver ; le profil publié sort de la
    recherche), `admin_overview` (A1). Toujours avec une ligne au journal.
  - `can_change_provider_status` reproduit `canChangeProviderStatus` (test de comparaison sur les 49 cas).
  - Renfort trouvé à la relecture : `quote_json` (S6) ne répond plus que pour un devis dont on fait partie.
- **Code partagé** (`utils/adminViews.ts`) : l'activité (A1), l'aperçu des contenus signalés (A3) et la
  recherche des comptes (A4) sortent du faux serveur ; le client Supabase utilise exactement les mêmes fonctions.
- **Client** (`api/supabase/admin.ts`) : les 9 opérations d'admin.
- **Seed** : le journal de modération de démo.
- **Tests** : 7 scénarios « administration » joués contre le faux serveur ET Supabase (sur des comptes et profils
  neufs : la démo ne bouge pas) ; libellés des signalements de démo identiques au faux serveur. Tests SQL
  `08_admin.test.sql` (16).
- **Reporté** (questions ouvertes n° 45) : recherche des comptes en SQL quand il y en aura beaucoup, couper la
  session d'un compte suspendu, supprimer le fichier d'une photo masquée.

### S10 : photo de profil et suppression du compte (03/12/2026)

Branche `claude/project-thread-ys7n06`, PR vers `dev`. Les favoris en base sont sortis dans une PR à part (S10b) :
ils demandent de nouvelles opérations et de toucher au site et à l'app, alors que S10 ne change aucun écran.

- **Photo de profil** : dossier public `avatars` dans Supabase Storage, un sous-dossier par compte (seul son
  propriétaire y dépose ou efface). `updateMe` y range la photo choisie (data URL) et efface l'ancienne quand elle
  est remplacée ou retirée.
- **Supprimer son compte** (`delete_my_account`, règles du faux serveur) : refusé s'il reste une réservation à
  venir (409) ou pour un admin (422) ; sinon le compte est **anonymisé** (nom, email, téléphone, photo), ses
  demandes ouvertes annulées, son profil prestataire retiré du site avec ses photos. Côté connexion : email
  anonymisé, identités et sessions effacées, compte bloqué. Le client efface ensuite ses fichiers dans Storage.
- **Toutes les opérations de l'ApiClient sont branchées sur Supabase** : un test le vérifie
  (`supabaseOperations`). `withNotImplemented` reste comme filet pour une future opération.
- **Code** : `api/supabase/storage.ts` regroupe le dépôt de photos (prestataires et comptes).
- **Tests** : 4 scénarios « mon compte » joués contre le faux serveur ET Supabase, plus 2 vérifications
  Supabase (fichiers effacés, connexion anonymisée). Tests SQL `09_compte_rgpd.test.sql` (9).

### S10b : favoris liés au compte (03/12/2026)

Branche `claude/project-thread-ys7n06`, PR vers `dev` (questions ouvertes n° 23 traitée).

- **API** : `listFavorites` (du plus récent au plus ancien), `addFavorite` (prestataire publié seulement, sinon
  404 `provider_not_found` ; sans effet s'il y est déjà), `removeFavorite` (sans effet s'il n'y est pas).
  Faux serveur : `GET/PUT/DELETE /api/me/favorites[/:id]`, nouvelle collection `favorites`.
- **Base** : table `favorites` (compte + prestataire), règles d'accès : chacun lit, ajoute et retire les siens.
  Supprimer son compte (S10) efface ses favoris (déclencheur, et faux serveur).
- **Site et app** : les cartes gardent le store local (le cœur répond tout de suite, même sans compte).
  `FavoritesSync` (monté dans `AppProviders`) utilise le hook commun `useFavoritesSync` : à la connexion, les
  favoris ajoutés sans compte partent sur le compte puis le store reçoit la liste du compte ; ensuite chaque clic
  est envoyé ; à la déconnexion, le store est vidé. « Vider mes favoris » (Mon compte) vide aussi le compte.
- **Tests** : 2 scénarios joués contre le faux serveur ET Supabase, 3 tests de `FavoritesSync` (fusion, clics,
  hors ligne), tests SQL `10_favoris.test.sql` (9).

Prochaine étape : **S11** (bascule de `dev` et de l'app sur wenzee-staging, `pg_cron`, Playwright).

### S11a : base staging, tâches de nuit, parcours contre Supabase (03/12/2026)

Branche `claude/project-thread-ys7n06`, PR vers `dev`. S11 est coupée en deux : **S11a** (site `dev` et base
staging) puis **S11b** (l'app mobile sur Supabase).

- **Tâches de nuit** (`pg_cron`, migration `taches_planifiees`) : réservations passées terminées, demandes sans
  réponse expirées (en plus des appels avant chaque lecture), et nouvelle **purge** des événements supprimés depuis
  plus de 30 jours (`purge_deleted_events`, interdite aux comptes).
- **Déploiement de la base** : workflow GitHub « Base staging » (`.github/workflows/staging.yml`) : à chaque fusion
  dans `dev` qui touche `supabase/migrations/`, `supabase db push` sur wenzee-staging ; lancé à la main une fois
  avec les données de démo. Sauté tant que les réglages GitHub ne sont pas posés.
- **Playwright contre Supabase local** : `apps/web/playwright.supabase.config.ts` + `e2e-supabase/` (site construit
  en mode Supabase) : comptes de démo, et inscription avec le vrai code (lu dans Mailpit) → demande de devis →
  devis du prestataire → réservation. Lancé dans la CI (job Supabase) et par `pnpm test:e2e:supabase`.
- **Réglages par Mouss** (une fois) : guide pas à pas dans `commandes.md`, « Mettre `dev` sur Supabase staging ».
  Le site `dev` passe sur staging dès que les variables Vercel (Preview, branche `dev`) sont posées.
- **Tests** : `11_taches_planifiees.test.sql` (6), 2 parcours Playwright Supabase.

Prochaine étape : **S11b** (l'app mobile sur Supabase), puis S12 (connexion Google).

### S11b : l'app mobile sur Supabase (03/12/2026)

Branche `claude/project-thread-ys7n06`, PR vers `dev`.

- **Choix de la source** (`apps/mobile/src/lib/api/client.ts`) : `EXPO_PUBLIC_USE_MOCKS` (`true` par défaut, rien à
  régler pour garder la démo), sinon Supabase avec `EXPO_PUBLIC_SUPABASE_URL` et la clé **publique**
  (`apps/mobile/.env.example`). Les écrans ne changent pas : c'est le même `ApiClient`.
- **Session** : gardée dans le téléphone (AsyncStorage, nouvelle option `storage` de `createSupabase`), renouvelée
  seulement quand l'app est à l'écran (conseil de Supabase).
- **Données de démo** : en mode Supabase, la base de démo du téléphone n'est plus chargée et « Réinitialiser les
  données de démo » est caché (`usesDemoData`). Les comptes de démo restent (ils viennent de la base).
- **Photos** (reporté de S4) : envoyées en `ArrayBuffer`, accepté aussi par le téléphone.
- **Vérifié** : l'app se construit en mode Supabase (`expo export`), variables bien intégrées. Test Supabase :
  la session gardée dans un stockage asynchrone survit à un nouveau client (l'app relancée).
- **Pas encore** : essai sur un vrai téléphone contre staging (après les réglages de S11a, guide dans
  `commandes.md`).

Prochaine étape : **S12** (connexion Google, site + app).

### S12 : connexion avec Google (03/12/2026)

Branche `claude/project-thread-ys7n06`, PR vers `dev`. Dernière PR du plan Supabase S0 → S12.

- **API** : `startGoogleSignIn({ redirectTo })` renvoie l'adresse de la page Google ; `completeGoogleSignIn({ code })`
  échange le code du retour contre une session (compte créé la 1re fois). Erreur : 400 `google_sign_in_failed`.
- **Supabase** : `signInWithOAuth` (flux **PKCE** pour tout le client : le retour porte `?code=…`) puis
  `exchangeCodeForSession`. Migration `connexion_google` : le profil prend prénom, nom et photo du compte Google.
- **Faux serveur** : Google simulé, retour immédiat avec un code de démo (`demo-google`) qui ouvre le compte
  « Awa Google » (`google.demo@example.com`) : le parcours se teste sans vrai Google.
- **Site** : « Continuer avec Google » part vers Google ; retour sur `/connexion/google` (`GoogleCallbackPage`),
  puis la page demandée (`?retour=`). `lib/leavePage.ts` : quitter le site (remplacé dans les tests).
- **App** : la page Google s'ouvre dans un navigateur intégré (`expo-web-browser`, ajouté), retour sur
  `wenzee://connexion/google` (`exp://…` dans Expo Go). Sur la démo, pas de navigateur.
- **Apple** : toujours « bientôt disponible » (lot M16).
- **Réglages par Mouss** : Google Cloud + Supabase + adresses de retour, guide dans `commandes.md`
  (« Connexion avec Google »).
- **Tests** : 3 scénarios joués contre le faux serveur ET Supabase (+ parcours simulé complet, adresse PKCE vers
  Google), `12_connexion_google.test.sql` (4), pages web (5), écran mobile, Playwright (démo).

Prochaine étape : le plan Supabase est terminé. Tests manuels par Mouss (`tests-manuels-back-end.md`), puis le
lot 11 (emails transactionnels, suivi des erreurs, projet de production) vers la bêta.

### Tests manuels du back-end (03/12/2026)

Mouss n'avait rien testé à la main depuis S1 : [`tests-manuels-back-end.md`](tests-manuels-back-end.md) liste
tous les essais à faire (réglages local et staging, puis domaine par domaine, app mobile comprise), avec le
résultat attendu et une case à cocher.

## App mobile : report de « Mon compte », 3ᵉ partie, notifications et départ sans enregistrer (02/12/2026)

Reports **M-5 et M-6** de [`reports-mobile.md`](reports-mobile.md), dernière PR du report « Mon compte » (M-7 attend
une vue en liste dans l'app). Branche `claude/project-thread-m12cxu`, PR vers `dev`.

- **Notifications regroupées** (M-5) comme sur le site : Messages, Demandes et réservations, Actualités (icône et
  titre), chaque sujet avec ce qu'il couvre et ses interrupteurs (email, notification, SMS, ordre du site). Le sujet
  « Messages » devient « Nouveaux messages ». **Annuler** remet les valeurs enregistrées (grisé tant que rien n'a
  changé).
- **Alerte avant de quitter** (M-6) : `useLeaveGuard` (sur `usePreventRemove` d'Expo Router) ouvre « Quitter sans
  enregistrer ? » (Rester / Quitter) quand on quitte « Mes informations », « Notifications » ou « Mot de passe » avec
  des modifications non enregistrées : bouton Retour, geste ou bouton Android.
- « Mes informations » reprend les valeurs nettoyées par le serveur après « Enregistrer » (ex. espaces autour de la
  ville), sinon l'écran se croyait encore modifié. `useSaveAccount.save` accepte un `onSaved`.
- Tests : `account.test.tsx` (+4, 1 adapté) ; 460 tests mobiles.

## App mobile : report de « Mon compte », 2ᵉ partie, photo de profil (02/12/2026)

Report **M-2** de [`reports-mobile.md`](reports-mobile.md). Branche `claude/project-thread-m12cxu`, PR #91 vers `dev`, fusionnée.
Suivante : M-5 et M-6 (notifications groupées, alerte avant de quitter).

- « Mes informations » commence par la photo (grand avatar, nouvelle taille `xl` = 96 px), « Changer la photo » et
  « Retirer la photo ». La nouvelle photo est un **aperçu** : elle part avec « Enregistrer », comme sur le site.
- `src/lib/pickAvatar.ts` : photothèque du téléphone (`expo-image-picker`, recadrage carré), photo réduite à 400 px
  (`expo-image-manipulator`), renvoyée en data URL JPEG (comme le site au MVP ; Supabase Storage au lot 10, question
  n° 4). Pas de demande d'autorisation : la photothèque système n'en a pas besoin. Le plugin `expo-image-picker` est
  déclaré dans `app.json` (texte d'autorisation des photos, caméra et micro désactivés) pour les builds EAS.
- Nouvelles dépendances : `expo-image-picker` ~58.0.10 et `expo-image-manipulator` ~58.0.16 (versions de l'Expo SDK 58,
  toutes deux dans Expo Go).
- Tests : `account.test.tsx` (+2), `pickAvatar.test.ts` (3) ; 456 tests mobiles.

## App mobile : report de « Mon compte », 1ʳᵉ partie (30/11/2026)

Demande de Mouss (30/11) : reporter dans l'app la refonte « Mon compte » du site (#87), en petites PR. Celle-ci fait
les reports **M-1, M-3 et M-4** de [`reports-mobile.md`](reports-mobile.md). Branche `claude/project-thread-m12cxu`,
PR #90 vers `dev`, fusionnée. Suivantes : M-2 (photo), puis M-5 et M-6 (notifications groupées, alerte avant de quitter).

- **Ville** (M-1) : champ facultatif dans « Mes informations » (80 caractères maximum, erreur traduite).
- **« Membre depuis mars 2025 »** (M-4) sous l'email, en haut du compte (`monthYear` de `lib/dates.ts`, déjà utilisé
  pour les avis ; la langue de l'app décide du format).
- **Mot de passe** (M-3) : nouvelle ligne « Mot de passe » dans le compte → `/mon-compte/mot-de-passe`
  (`PasswordScreen`) : actuel, nouveau (règles cochées en direct, comme l'inscription), confirmation. Le mauvais mot
  de passe actuel s'affiche sous son champ. Compte Google / Apple : un message à la place du formulaire. Schéma et
  hook partagés (`changePasswordFormSchema`, `useChangePassword`).
- Test corrigé : `quote.test.tsx` échouait le dernier jour du mois (le calendrier du devis s'ouvre sur le mois de
  demain). Le test vise désormais le mois qui suit celui de demain.
- Tests : `account.test.tsx` (+5) ; 451 tests mobiles.

## App mobile : avertissement « ImageBackground is deprecated » supprimé (29/11/2026)

Signalé par Mouss (avertissement jaune dans Metro). Branche `claude/project-thread-fuoa9v`, PR #88 vers `dev`.

- **Cause** : l'app n'utilise pas `ImageBackground`. C'est NativeWind (`react-native-css-interop` 0.2.7, dernière
  version) qui le lisait au démarrage pour lui brancher `className`. Depuis React Native 0.88, la simple lecture de
  `ImageBackground` sur `react-native` affiche l'avertissement.
- **Correctif** : `pnpm patch` (`patches/react-native-css-interop@0.2.7.patch`, déclaré dans `pnpm-workspace.yaml`)
  qui retire ce branchement. Aucun changement de rendu : aucun écran ne s'en sert.
- Test : `src/test/deprecations.test.ts` échoue si le runtime NativeWind relit `ImageBackground`.
- **À retirer** quand NativeWind publiera une version corrigée (sinon `pnpm install` refusera le patch au changement
  de version, ce qui le signalera).

## App mobile : grille « Explore nos catégories » (29/11/2026)

Demande de Mouss, d'après une maquette. Branche `feat/mobile-categories-grille` (depuis `dev`), PR vers `dev`.
Détail, mesures et écarts :
[`docs/mobile-home-categories-validation.md`](../docs/mobile-home-categories-validation.md).

- `CategoriesSection` et `categoryTiles.ts` (`features/search/`) : 8 tuiles illustrées, 4 colonnes (2 si le texte ne tient
  pas), noms entiers, « Tout voir → ». Navigation et filtres inchangés.
- **Choix de Mouss** : noms et ordre de la maquette sur la grille seulement (`home.categoryTiles`, fr / en) ;
  illustrations détourées de la maquette. Suite : questions-ouvertes n° 42.

## Question ouverte : librairies de calendrier React Native (29/11/2026)

Question de Mouss. Rien de codé : ajout de la n° 41 dans `questions-ouvertes.md`. On garde le calendrier maison ;
Flash Calendar plus tard pour les périodes et les disponibilités ; expo-calendar pour « Ajouter à mon agenda ».

## Site : refonte de « Mon compte » (27/11/2026)

Demande de Mouss : refondre la page existante `/espace/compte` (C8) d'après une maquette (1536 × 1024), sans
fonction fictive. Branche `feat/mon-compte`, remise à jour sur `dev` et PR ouverte le 29/11/2026. Détail, mesures et
écarts :
[`docs/account-redesign-validation.md`](../docs/account-redesign-validation.md).

- **Décisions de Mouss (27/11)** : ajouter la **ville** (pas de fuseau horaire) ; **photo de profil** avec le
  mécanisme de la galerie ; **nouvelle opération `changePassword`**.
- **`@afro/common`** : `user.city`, `updateMeInputSchema` (+ `city`, `avatarUrl` ; absent = retiré),
  `accountFormSchema` (+ `city`, `avatarUrl`), `changePasswordInputSchema` / `changePasswordFormSchema`,
  `ApiClient.changePassword` (`POST /api/me/password`, erreurs `wrong_password`, `no_password`), `useChangePassword`,
  textes fr / en. **À implémenter côté Supabase au lot 10** (`auth.updateUser`, Storage pour l'avatar).
- **Site** (`features/account/`) : bannière (`SpaceBanner`, partagée avec le tableau de bord), menu des rubriques
  (`?rubrique=` : informations, notifications, securite, preferences ; pastilles défilantes sous 1024 px),
  Informations (photo avec aperçu, formulaire 2 colonnes, Annuler), Notifications (interrupteurs, nouveau
  `components/ui/switch.tsx`), Sécurité (mot de passe + suppression du compte), Préférences (vue des résultats,
  favoris), Déconnexion confirmée. Garde « Quitter sans enregistrer ? » (`useBlocker`).
- **App mobile : rien de changé** (demande de Mouss) ; elle garde la ville et la photo en enregistrant. Les reports
  sont listés dans [`reports-mobile.md`](reports-mobile.md).
- Tests : `me.test.ts` (ville, photo, mot de passe), `accountForm.test.ts`, `authForms.test.ts` ;
  `AccountPage.test.tsx` (18), `accountLib.test.ts` ; `e2e/account.spec.ts` (parcours C8 + mot de passe, desktop
  et mobile).

## App mobile : header dynamique d'un événement et date en panneau du bas (29/11/2026)

Demande de Mouss. Branche `feat/mobile-evenement-header-et-date`, PR #84 vers `dev`.

- **`DynamicHeader`** (+ `HeaderButton`) : la partie commune extraite de `DynamicVendorHeader`, avec des actions libres
  à droite. La fiche prestataire garde le même rendu ; la page d'un événement y met Modifier et Supprimer. Ses boutons
  carrés deviennent ronds, comme sur la fiche.
- **`HeaderStatusBar`** : heure et batterie blanches sur la photo, sombres quand le voile clair est là.
- **Date** (créer et modifier) : `AppBottomSheet` (gorhom, variante `settings`) au lieu de l'ancien panneau `Modal` ;
  le jour n'est gardé qu'avec « Valider la date », le clavier se ferme avant l'ouverture.
- Tests : `dynamicHeader.test.tsx` (+3), `events.test.tsx` (+2). Vu sur simulateur (390 × 844, clair) : haut de page,
  page défilée, panneau de date.
- **À voir sur téléphone** : couleur de la barre d'état. L'état calculé est juste dans les deux sens, mais la barre du
  simulateur ne le suit pas de façon fiable (même défaut mesuré avec l'ancienne version). Aussi : Android, sombre,
  gestes du panneau.

## App mobile : deux corrections, suppression d'un événement et pied du chat (29/11/2026)

Signalées par Mouss. Branche `fix/mobile-suppression-evenement-et-chat` (depuis `dev`).

- **Événement supprimé encore dans la liste** : `useDeleteEvent` (`@afro/common`) ne rechargeait pas la liste, en
  comptant sur son réaffichage (vrai sur le site). Dans l'app, l'onglet reste monté sous le détail. Maintenant
  l'événement sort tout de suite du cache, puis la liste est rechargée ; le détail supprimé, lui, ne l'est pas (404).
- **Bande beige sous la zone d'écriture du chat** : même correctif que « Ta recherche » (#77), le pied porte la marge
  sûre du bas. En plus, `lib/useBottomInset` la réduit à 8 px clavier ouvert (sinon un vide au-dessus du clavier).
  Le bandeau « conversation close » en profite. Vaut aussi côté prestataire (même écran).
- Tests : `events.test.tsx` (la liste affichée, pas seulement la base), `messaging.test.tsx` (+2) ; 420 tests mobiles,
  421 `@afro/common`, 328 web. Vu sur simulateur (390 × 844) sans clavier ; **clavier ouvert et Android à voir sur
  téléphone**.

## App mobile : refonte de « Mon compte » (28/11/2026)

Demande de Mouss, d'après une maquette : page en deux blocs avec icônes, profil cliquable, panneaux Apparence et
Langue sur `@gorhom/bottom-sheet`. Fonctions du compte inchangées. En plus : icône **calendrier** pour l'onglet
Événements. Branche `feat/mobile-account-refonte` (depuis `dev`), PR vers `dev`. **Choix validés par Mouss le 29/11/2026.**
Reports : questions-ouvertes n° 39 et 40. Détail, cycles et écarts :
[`docs/mobile-account-refonte-validation.md`](../docs/mobile-account-refonte-validation.md).

- `AppBottomSheet` : variante `settings` ; `PreferenceSheet` (réglages réutilisable) ; `AccountSheets` (Apparence,
  Langue, Informations légales) ; `AccountParts` (profil, encart, groupes et lignes). `ChoiceSheet` et
  `WenzeeSymbolIcon` supprimés (plus utilisés).
- Thème appliqué en direct + « Terminé » ; langue avec « Appliquer » ; « Automatique » devient « Système ».
- Tests : `account.test.tsx` (+3, 1 adapté), `tabLabels.test.tsx` adapté ; 418 tests mobiles.

## App mobile : refonte de la liste des Messages (28/11/2026)

Demande de Mouss, d'après une maquette : en-tête avec recherche et « Nouvelle conversation », pastilles Tous / Non lus /
Devis, lignes avec photo, catégorie, badge vérifié et non-lus. Fil de discussion et messagerie inchangés. Branche
`feat/mobile-messages-refonte` (depuis `dev`), PR vers `dev`. **Validée par Mouss le 28/11/2026.** Détail, cycles et écarts :
[`docs/mobile-messages-refonte-validation.md`](../docs/mobile-messages-refonte-validation.md).

- `useConversationList` croise conversations, demandes de devis et catégories (requêtes existantes) ; logique pure
  dans `conversationList.ts` ; composants dans `features/messaging/list/`. `conversationTime` (« Hier ») dans `dates.ts`.
- Choix validés : tutoiement (« Toi : ») ; « Devis » = devis envoyé ; « Non lus (n) » = conversations non lues ;
  « Nouvelle conversation » → Recherche (masqué côté prestataire). Reports : questions-ouvertes n° 35 à 38.
- Tests : `conversationList.test.ts` (7), `messaging.test.tsx` (+7), `dates.test.ts` (+1) ; 416 tests mobiles.

## Site : page Favoris à la place d'Offres & Deals et de Contact (02/12/2026)

Demande de Mouss : « pour le moment on retire Contact et Offres & Deals et on les remplace par Favoris dans le web ».
Branche `claude/project-thread-he4ee5` (depuis `dev`), PR vers `dev`. Captures : `/mnt/project-files/favoris-site/`.

- **Navbar** : « Favoris » (→ `/favoris`) prend la place d'« Offres & Deals » (Accueil, Prestataires, Événements,
  Favoris, Notre mission), aussi dans le menu du téléphone (l'ancien lien Favoris en double y est retiré).
- **Pied de page** (`footerContent.ts`) : « Découvrir » montre Favoris au lieu d'Offres & Deals ; « Contactez-nous »
  est retiré d'« Aide & Support ». Les routes `/offres` et `/contact` restent (pages « bientôt disponible »), sans lien.
- **Page Favoris** (`features/favorites/`), calquée sur l'écran mobile : `FavoritesPage` (même `ProviderCard` que la
  recherche, cœur compris ; compteur ; pastilles par catégorie principale quand il y en a plusieurs ; sous chaque carte
  « Demander un devis » et `AddToEventButton` ; état vide → recherche), `useFavoriteProviders` (recherche existante avec
  le filtre `ids`, 50 au plus), `favoritesView` (logique pure, copie de celle du mobile). Pas besoin d'être connecté.
- Tests : `favoritesView.test.ts` (5), `FavoritesPage.test.tsx` (4), `Navbar.test.tsx` et `SiteFooter.test.tsx` mis à
  jour ; e2e `favorites.spec.ts` (cœur dans la recherche → navbar → page → retrait ; pied de page), ordinateur + téléphone.
- À plus tard : `favoritesView` est en double (web + mobile) ; à remonter dans `packages/common` si elle évolue.

## App mobile : écran Favoris (28/11/2026)

Demande de Mouss : remplacer l'onglet Favoris vide par un vrai écran. Branche `feat/mobile-favoris` (depuis `dev`),
PR vers `dev`. Détail : [`docs/mobile-favoris-validation.md`](../docs/mobile-favoris-validation.md) ; choix à valider :
questions-ouvertes n° 34.

- `features/favorites/` : `FavoritesScreen` (grille 2 colonnes de `ProviderMiniCard`, cœur compris ; compteur ;
  pastilles par catégorie principale ; « Devis » et « Ajouter à un événement » sous chaque carte ; état vide qui
  ramène à la Recherche), `useFavoriteProviders` (données), `favoritesView` (logique pure : ordre des cœurs,
  catégories, filtre).
- Même état que la Recherche et la fiche : le store `stores/favorites.ts` (AsyncStorage), inchangé.
- `@afro/common` : filtre `ids` dans la recherche (schéma, mock MSW, handler) ; `useProviderSearch(filters, { enabled })`.
- Animations Reanimated (fondu à l'entrée et à la sortie, les autres cartes glissent) ; Moti non installé.
- Correction transverse : `cn` connaît les tailles `text-h1/h2/h3` → les titres gardent la couleur du thème
  (ils étaient noirs en sombre dans toute l'app).
- Tests : `favoritesView.test.ts` (6), `favorites.test.tsx` (9, dont la synchro avec la Recherche), `cn.test.ts` (+1),
  Vitest `@afro/common` (+2 pour `ids`). Captures clair / sombre (liste + vide) sur iPhone 17e.

## App mobile : « Ajouter à un événement » en bottom sheet, et audit des panneaux (28/11/2026)

Demande de Mouss : refondre ce qui s'ouvre au toucher de « Ajouter à un événement » avec `@gorhom/bottom-sheet`, et
auditer tout `apps/mobile` pour en faire un pattern global. Le bouton ne change pas. Branche
`feat/mobile-add-to-event-sheet`, PR vers `dev`. Détail : [`docs/mobile-add-to-event-validation.md`](../docs/mobile-add-to-event-validation.md) ;
audit : [`docs/mobile-bottom-sheet-audit.md`](../docs/mobile-bottom-sheet-audit.md).

- `features/events/useAddToEvent.ts` (logique : `useEvents`, `useAddEventProvider`) et `AddToEventSheet.tsx`
  (affichage : cartes photo / type / date / ville / invités / prestataires, état vide, confirmation ou erreur dans
  le panneau). « Nouvel événement » → formulaire existant → retour sur la fiche (`?evenementCree=`) avec le panneau
  rouvert sur le nouvel événement.
- `AppBottomSheet` : `subtitle`, `fitContent` (hauteur du contenu), en-tête dans `handleComponent` (sinon oublié dans
  la hauteur), **bouton retour d'Android** (n'était pas géré, filtres compris).
- Audit : 4 migrations prioritaires proposées (Accepter le devis, Décliner une demande, Apparence / Langue, date du
  formulaire), puis suppression de `components/BottomSheet.tsx`. **Aucune faite sans validation.**
- Tests : +7 dans `events.test.tsx`, +2 dans `AppBottomSheet.test.tsx`. Captures iPhone 17e et 18 Pro Max ;
  Android non vérifié (pas d'émulateur).

## App mobile : header dynamique des fiches prestataires (28/11/2026)

Demande de Mouss : un header en surimpression sur la fiche prestataire, où **le nom remonte dans la barre** quand
on fait défiler, sans jamais bouger Retour ni Favori. `apps/mobile` uniquement. Branche `feat/mobile-dynamic-header`, PR #78 vers `dev`.
Détail : [`docs/mobile-dynamic-header-validation.md`](../docs/mobile-dynamic-header-validation.md).

- **Réutilisable** : `src/components/dynamic-header/` — `useDynamicHeader()` (toute la logique de scroll :
  Reanimated, mesure du titre avec `onLayout` + `measureLayout`, Safe Area) et `DynamicVendorHeader` (titre,
  `isFavorite`, `onBack`, `onToggleFavorite` ; ne connaît aucun prestataire).
- Apparition liée à la **position réelle** du titre principal (`titleRevealProgress`, pas de seuil fixe), fondu +
  légère montée, voile translucide (flou expo-blur sur iPhone), aucun re-render pendant le scroll.
- Fiche : `ScrollView` → `Animated.ScrollView` (même et unique scroll). Le bouton Retour quitte la galerie pour le
  header (photos, compteur et visionneuse inchangés). **Nouveau** : le cœur Favori sur la fiche (même store que les cartes).
- Tests : `dynamicHeader.test.tsx` (12), 3 parcours dans `profile.test.tsx` ; 362 tests mobiles au vert.
  **Validation visuelle** : voir le document (simulateur).

## App mobile : écran « Ta recherche », pied de page et invités (28/11/2026)

Demande de Mouss (même branche que les filtres, `feat/mobile-filtres`, non commitée). Détail :
[`docs/search-screen-ui-fixes.md`](../docs/search-screen-ui-fixes.md).

- **Plus de bande beige sous le pied** : le conteneur ne prend que la marge sûre du haut ; le pied blanc porte celle
  du bas (`useSafeAreaInsets`) et descend jusqu'au bord de l'écran. Clavier géré (`KeyboardAvoidingView`).
- **Invités** : un champ numérique (`Input`, icône personnes, clavier numérique) remplace les boutons − / + ;
  chiffres seulement, vide permis pendant la saisie, 1 à 1 000.

## App mobile : filtres de recherche en bottom sheet (28/11/2026)

Demande de Mouss : refondre les filtres façon Airbnb avec `@gorhom/bottom-sheet`, sans toucher à la pilule de
recherche ni au moteur. Branche `feat/mobile-filtres` (depuis `dev`), **non commitée**. Détail et écarts :
[`docs/mobile-search-filters-validation.md`](../docs/mobile-search-filters-validation.md).

- **Bouton Filtres seulement pendant une recherche** (état `results` de l'écran) : masqué en découverte et au retour.
  Seul changement de `SearchPill` : l'option `showFilters`.
- **Composant réutilisable `components/AppBottomSheet`** (demande de Mouss) ; **`SearchFiltersSheet`** dessus :
  liste des filtres, sous-écrans dans le même panneau (catégorie, lieu, date, budget, note, tri, origines),
  vérifiés, brouillon appliqué seulement par « Afficher N prestataires ». L'ancien `FiltersSheet` plein écran est retiré.
- Dépendances : `@gorhom/bottom-sheet` 5.2.14, `react-native-gesture-handler` ~3.3.0 (SDK 58) ; providers à la racine.
- Écarts dus au moteur (une catégorie, budget maximum, une date, pas de rayon) : documentés, n° 33.
- Tests : `filters.test.tsx` (8), `AppBottomSheet.test.tsx` (2). **Captures à faire** (Expo Go du simulateur).

## App mobile : planificateur d'événements (27/11/2026)

Demande de Mouss : reprendre le planificateur du site dans l'app (onglet Événements), d'après une maquette mobile,
**sans nouvelle logique métier**. Branche `feat/mobile-evenements` (depuis `dev`), **non commitée** (validation de
Mouss d'abord). Détail, correspondances et écarts : [`docs/mobile-event-planner-validation.md`](../docs/mobile-event-planner-validation.md).

- **Écrans** (`features/events/`, mêmes adresses que le site) : Mes événements
  (cartes, état vide), Créer / Modifier (même formulaire en 3 étapes), Détail (couverture, Modifier / Supprimer,
  prestataires par famille, retenir, retirer, « Complète ton événement »), Ajouter un prestataire, Demander les
  devis. Fiche prestataire : « Ajouter à un événement » (panneau du bas, « Nouvel événement »).
- « Mes événements » est l'onglet (`app/(tabs)/evenements.tsx`, barre d'onglets visible). **Créer, consulter, modifier,
  ajouter un prestataire et demander les devis s'ouvrent par-dessus les onglets** (`app/evenements/…`), **sans la barre**
  (demande de Mouss, 28/11/2026) ; « retour » ou une suppression ramènent à la liste. Pas de header global.
- **Rien de dupliqué** : hooks, règles et API de `@afro/common` ; brouillon / validation du formulaire et familles
  conseillées **déplacés du site vers `@afro/common`** (`utils/eventForm.ts`, `utils/eventPlanning.ts`), le site les
  ré-exporte sans changement.
- Nouveaux composants transverses : `ConfirmModal`, `Toaster` + `stores/toasts.ts` (« Annuler » après une
  suppression). Textes : section `events` (fr / en).
- Au passage : le test « activité récente » du back-office dépendait de l'heure (« hier » ou « il y a 22 h » selon
  l'heure du test) ; il accepte maintenant les deux.
- Tests : `events.test.tsx` (14), `eventForm.test.ts` (6). **Validation visuelle à faire** (Expo Go du simulateur
  en 57, projet en SDK 58).

## Site et app : typo arrondie Nunito (27/11/2026)

Demande de Mouss : « une typo plus arrondie comme le logo ». Quatre pistes montrées avant tout code
(`/mnt/project-files/typo-arrondie/`, planche `index.html`) : actuel, **Nunito partout (choisie)**, Nunito + Baloo 2,
Quicksand. Branche `claude/project-thread-pybku6` (depuis `dev`), PR #75 vers `dev` (site et app dans la même PR).

- **Nunito** (Google Fonts, licence OFL, la police du mot « Wenzee » du logo) pour le texte **et** les titres :
  `--font-sans` et `--font-display` dans `packages/config/tailwind/theme.css`, lien Google Fonts de
  `apps/web/index.html` (graisses 400 à 900), `tokens.json`.
- `font-display` reste la classe des titres (h1–h3 par défaut) : la hiérarchie se fait par la taille et la graisse.
- Aucun composant modifié (seulement des commentaires qui citaient Playfair). Tests : 328 unitaires, 184 Playwright, inchangés.
- **App mobile** : `@expo-google-fonts/nunito` remplace `inter` et `playfair-display`. `useAppReady` charge
  `Nunito_400Regular`, `_500Medium`, `_600SemiBold`, `_700Bold` ; dans le preset, `font-sans*` → ces graisses,
  `font-display` → `Nunito_700Bold`, `font-display-semibold` → `Nunito_600SemiBold`. Barre d'onglets et tests adaptés
  (333 tests mobiles). La maquette mobile (`/mnt/project-files/maquette-mobile/index.html`) est passée en Nunito aussi.
- Captures : avant = `typo-arrondie/captures/a-actuel/`, après = `typo-arrondie/apres-site/`.

## App mobile : Recherche enrichie façon Airbnb (27/11/2026)

Demande de Mouss : « plus de contenu sur la page Recherche de l'app, inspire-toi d'Airbnb ». On ajoute du contenu à
l'**état initial** (sans recherche) ; la barre d'onglets, la pilule et les résultats ne changent pas.
Branche `claude/project-thread-fdrn0k` (depuis `dev`), PR vers `dev`.

- **5 rangées horizontales** sous les catégories (`search/homeSections.ts`, `ProviderRow`) : Libres samedi (prochain
  samedi, règle n° 3), Pour régaler tes invités (traiteur-boissons), Talents à Paris, Pour faire danser la fête
  (musique-animation), Petits budgets (< 300 €). Chacune est un `useProviderSearch` (8 cartes, données MSW, aucune
  nouvelle API) ; son titre (« Tout voir ») ouvre les résultats avec les mêmes filtres (`replace`). Place réservée
  pendant le chargement ; une rangée vide ou en erreur disparaît.
- **Petite carte** `ProviderMiniCard` : photo carrée, étiquette « Coup de cœur » (note ≥ 4,8, ≥ 5 avis) ou « Vérifié »,
  cœur, nom, note, catégorie · ville, prix « dès … ». `providerLabels.ts` (catégorie principale, coup de cœur).
- **Favoris sur le téléphone** : `stores/favorites.ts` (zustand + AsyncStorage, rechargé dans `prepareDemoData`),
  `features/favorites/FavoriteButton`. L'onglet Favoris reste vide (questions-ouvertes n° 31).
- **« Comment ça marche »** (`HowItWorks`) : 3 étapes qui rappellent le devis gratuit.
- Tests : `homeSections.test.ts`, `stores/favorites.test.ts`, `searchRows.test.tsx` (rangées, « Tout voir », cœur,
  carte → profil, rangée vide / en erreur), anglais ; `searchHome.test.tsx` adapté. 333 tests mobiles.
- Aperçu clair / sombre (HTML fidèle, pas de simulateur) : `/mnt/project-files/recherche-mobile-airbnb/`.

## App mobile : libellés et icônes de la barre d'onglets (27/11/2026)

Demande de Mouss : onglets Recherche, Favoris, Événements, Messages, Profil, avec leur nom sous l'icône et le
symbole Wenzee pour Événements, **sans toucher au fonctionnement de la barre**. Branche `feat/onglets-labels`
(depuis `dev`), PR vers `dev`.

- **Libellés** sous chaque icône (`GlassTabBar`) : `Animated.Text` dont l'opacité suit la valeur `progress` existante
  de la rétractation (fondu sur le premier quart du mouvement). Aucun nouvel état, aucune nouvelle animation ;
  hauteur, gestes et navigation inchangés. Cachés aux lecteurs d'écran : l'onglet garde son `accessibilityLabel`.
  Valable aussi pour la barre brune du mode pro.
- **Icône Événements** : `components/brand/WenzeeSymbolIcon` (les 3 tracés de `logoPaths`, au trait, sans le point
  final ; couleur et épaisseur données par la barre). Rangée sous `evenements` dans les icônes client.
- **Onglet « Compte » affiché « Profil »** (`tabs.profile`) ; l'écran et son adresse ne changent pas.
- **5 onglets dans l'ordre voulu** (demande de Mouss, même jour) : Recherche, Favoris, Événements, Messages, Profil.
  Favoris et Événements sont des **écrans vides** pour l'instant (`ComingSoonScreen`, lot facultatif).
- **« Mes demandes » n'est plus un onglet** (choix de Mouss) : `app/demandes.tsx` (même adresse `/demandes`), ouvert
  depuis une ligne « Mes demandes » de Profil (ou « Réservations »), par-dessus les onglets, avec un bouton Retour.
- **Onglet actif** : plus de pastille ronde derrière ; son nom est en gras et en couleur. Onglets inactifs plus grisés
  (clair `#7D6A5E`, sombre `#9C8574`, pro `#AE9886`).
- Tests : `navigation/tabLabels.test.tsx` (ordre, libellés visibles / masqués, nom gardé, symbole Wenzee, onglet actif
  sans pastille, écrans vides) ; `account.test.tsx` (« Mes demandes » depuis Profil, Retour) ; tests existants de la
  barre adaptés aux nouveaux onglets (noms seulement). 320 tests mobiles. GIF clair / sombre à faire.

## App mobile : la Recherche devient l'écran principal (27/11/2026)

Demande de Mouss : supprimer l'onglet Accueil ; la Recherche devient le premier onglet et l'écran d'ouverture
(après le splash). Branche `feat/recherche-accueil` (depuis `dev`), PR vers `dev`.

- **Onglets** : 4 au lieu de 5 (Recherche, Demandes, Messages, Compte). La Recherche est `app/(tabs)/index.tsx`
  (adresse `/`, avec la redirection vers `/pro` d'un prestataire resté en mode pro). Supprimés : l'onglet Accueil,
  la route `/recherche` (`wenzee://recherche`), `HomeScreen`, la bannière (`banniere-accueil.webp`), `tabs.home`.
- **Deux états** (`features/search/searchState.ts`) : « home » sans recherche (la pilule posée sur le carrousel
  « À la une », puis « Explore nos catégories ») ; « results » dès qu'un texte, une catégorie ou un filtre est choisi
  (rangée de catégories, résultats, tri, filtres). `?vue=resultats` garde les résultats sans filtre (« Tout voir »,
  « Tout »). Fondu + léger glissement entre les deux (Animated, coupé par « Réduire les animations »).
- **Retour à l'état initial** : flèche « Effacer la recherche » de la pilule, recherche vide validée, ou toucher
  l'onglet Recherche quand on y est déjà (`tabPress`).
- **« À la une »** : nouveau `FeaturedCarousel` (maquette de Mouss) : une `FlatList` horizontale page par page, photo
  plein écran, « Vérifié », note, prix, catégorie · origine · ville, points de pagination. La pilule n'a pas changé
  (seule option ajoutée : `canClear`).
- Sections déplacées sans réécriture : `features/home/HomeScreen.tsx` → `features/search/SearchHome.tsx`,
  `categoryIcons.ts` → `features/search/`. Liens `/recherche` (Demandes, Messages, profil, demande de devis) → `/`.
- Tests : `searchHome.test.tsx` (état initial, passage aux résultats, retours), `searchState.test.ts`, onglets (4,
  Recherche en premier), `search.test.tsx` et les autres écrans adaptés à `/` ; 313 tests mobiles.
- **Captures à faire** : Expo Go du simulateur est trop ancien pour le SDK (voir `questions-ouvertes.md` n° 29).

## Site : planificateur d'événements, page « Événements » (27/11/2026)

Demande de Mouss : faire de « Événements » (avant : page publique « Bientôt disponible ») un **planificateur**,
d'après une planche, **dans le site** à la même adresse (la maquette HTML intermédiaire n'est pas gardée, choix de Mouss).
Branche `feat/maquette-evenements`, PR vers `dev` à valider. Détail, mesures et écarts :
[`docs/events-planner-validation.md`](../docs/events-planner-validation.md).

- **Règle métier** : pas de réservation ni de paiement ici. On ajoute des prestataires, on leur demande un devis,
  on compare, on « retient » (≠ réserver ; la réservation reste l'acceptation d'un devis, règle n° 6).
- **`@afro/common`** : `schemas/event.ts` (événement, lien `EventProvider`, formulaire, envoi groupé),
  `rules/event.ts` (statut d'un prestataire **calculé depuis sa demande de devis**, compteurs, statut d'un
  événement, retenir, conversions vers la demande de devis), 10 opérations `ApiClient` (`listEvents`, `getEvent`,
  `createEvent`, `updateEvent`, `deleteEvent` / `restoreEvent` (suppression douce), `addEventProvider`,
  `removeEventProvider`, `requestEventQuotes`, `setEventProviderRetained`), handler `mocks/handlers/events.ts`,
  hooks `queries/useEvents.ts`, libellés (`PLANNED_EVENT_TYPE_LABELS`, `EVENT_BUDGET_LABELS`…).
- **« Demander les devis » crée de vraies demandes** (une par prestataire) via `sendQuoteRequest`, extrait de
  `handlers/quoteRequests.ts` (même code que le formulaire C1 : `canSendQuoteRequest`, conversation, masquage).
  Les refus (prestataire indisponible…) sont renvoyés un par un et affichés.
- **Seed** : 2 événements d'Aïssatou (mariage dans 75 jours, relié à ses vraies demandes à Saveurs de Dakar et
  Compagnie Akwaba ; anniversaire 30 ans). Tables `events`, `eventProviders` ; clé de sauvegarde mock passée en
  `v3` (la démo du navigateur repart du seed).
- **Site** (`features/events/`) : routes `/evenements`, `/nouveau`, `/:id`, `/:id/modifier`, `/:id/ajouter`,
  `/:id/devis` (connexion exigée, gabarit `EventsLayout` : navbar du site **sans** la section « Espace client », demande de Mouss). Formulaire **unique** création / modification en
  3 étapes (`?etape=`, brouillon en `sessionStorage`). Fiche prestataire : « Ajouter à un événement »
  (`AddToEventButton`, dans `ContactPanel`). Nouveaux composants partagés : `Toaster` + `stores/toasts.ts`
  (toasts, action « Annuler »), `ConfirmDialog`.
- Tests : `rules/event.test.ts`, `handlers/events.test.ts` ; `EventsPages.test.tsx` (21), `eventLib.test.ts`,
  `toasts.test.ts` ; `e2e/events.spec.ts` (desktop + mobile).

## Site : refonte du back-office admin (27/11/2026)

Demande de Mouss : refonte du back-office existant (`/admin/…`) d'après une maquette (1568 × 1003), **sans
changer les routes, les gardes ni les actions** ; pages secondaires harmonisées. Branche
`feat/admin-dashboard-redesign` (depuis `dev`), PR vers `dev` à valider par Mouss. Détail, mesures et écarts :
[`docs/admin-dashboard-redesign-validation.md`](../docs/admin-dashboard-redesign-validation.md).

- **`AdminLayout`** : `Navbar` en mode `appShell` (nouvelles props `appShell`, `leading`, `accountLabel` : sans
  liens du site ni animation de défilement), badge « Back office admin », cloche `AdminNotifications` (ce qui
  reste à traiter, depuis `useAdminOverview`), menu du compte « Admin ». Menu latéral fixe dès 1024 px
  (`SpaceNav` variante `sidebar`), tiroir en dessous. **Plus de pied de page** dans le back-office.
- **Vue d'ensemble** : `AdminPageHeader`, `AdminStatsGrid` (4 chiffres cliquables), `AdminPriorityTasks`
  (`lib/priorityTasks.ts` : profils à valider + signalements ouverts, plus anciens d'abord, « Examiner » →
  fiche ou `/admin/signalements#rep-…`), `AdminRecentActivity` (`lib/activityDisplay.ts`), `AdminQuickActions`.
- **Nouvelle opération `getAdminActivity`** (`GET /api/admin/activity?limit=`, schéma `adminActivityItemSchema`,
  hook `useAdminActivity`) : activité reconstruite depuis les tables (comptes, profils, envois en validation,
  signalements, journal de modération), rien d'inventé. **À implémenter aussi côté Supabase au lot 10.**
  `@afro/common` : `formatTimeAgo` (« il y a 12 min », « hier », « il y a 2 mois »).
- **Pages secondaires** : `AdminTable` (+ `AdminRow`, `AdminCell`) passe en cartes sous 768 px ; Profils à valider
  (vignette `ProviderThumbnail`, localisation, statut, « Examiner ») ; fiche en 2 colonnes (décision collante,
  `PhotoLightbox`) ; Signalements (filtres en segments, carte ciblée par l'ancre et mise au focus) ; Utilisateurs
  (avatar, type de compte, état vide). Messages de réussite (`AdminFeedback`) après chaque action.
- Tests : `formatDate.test.ts`, `admin.test.ts` (activité : accès, ordre, limite, mise à jour, pas de doublon),
  `priorityTasks.test.ts`, `activityDisplay.test.ts`, `AdminPages.test.tsx` (+ 21 tests : chiffres de la base,
  chargement, erreurs, états vides, tâches, ancre, activité, accès rapides, menu, en-tête, notifications,
  tiroir, retours après action) ; `e2e/admin-dashboard.spec.ts` (desktop + mobile).

## Menu du compte sous la navbar (27/11/2026)

Après la fusion des PR #67 et #68, le test e2e « le menu du compte s'ouvre… » échouait (ordinateur et mobile) :
le panneau s'ouvrait 6 px au-dessus du bas de la navbar (`sideOffset` 12 alors que l'avatar est à 18 px
du bas sur ordinateur, 14 px sur mobile). `sideOffset` passe à 18 dans `UserMenu.tsx`.

## Site : messagerie responsive sur téléphone (27/11/2026)

Demande de Mouss (capture du bug + maquette) : textes qui sortaient des bulles, onglets coupés, en-tête tassé.
Correction de l'existant, sans toucher à la logique. Même branche que le tableau de bord. Détail, causes et mesures :
[`docs/chat-mobile-validation.md`](../docs/chat-mobile-validation.md).

- **Bulles** (`MessageBubble`) : `min-w-0 max-w-[85%]`, `whitespace-pre-wrap [overflow-wrap:anywhere]` (un mot ou une
  URL sans espace revient à la ligne) ; bulle reçue sur fond sable.
- **Onglets de l'espace client** (`SpaceNav` « tabs ») : 4 colonnes sur téléphone ; si un libellé passerait sur
  2 lignes, **icônes seules** pour les 4 (choix de Mouss ; mesure dans `components/layout/useLabelsFit.ts`, libellés
  gardés pour les lecteurs d'écran) ; rangée icône + libellé dès 640 px.
- **En-tête du fil** (`ConversationThread`) : avatar, nom + badge vérifié, date courte ; statut + « Voir la demande »
  sur une 2ᵉ ligne sur téléphone. Défilement vers le dernier message : la liste seule (`scrollTop`), plus la page.
- **Zone d'écriture** (`MessageComposer`) : champ d'une ligne qui grandit, bouton rond, marge `safe-area-inset-bottom`.
- **Hauteur** (`MessagesPage`) en `100dvh` recalculée ; `index.html` : `interactive-widget=resizes-content` (clavier Android).
- **Menu du compte** (`UserMenu`) : `modal={false}` comme le menu « Prestataires » (le mode modal bloquait le défilement
  et retirait la barre de défilement : la page se décalait à l'ouverture, retour de Mouss) ; panneau sous la navbar
  (`sideOffset={12}`). Test e2e dans `auth.spec.ts`.
- **`StarRatingInput`** : la case radio invisible recouvre l'étoile (avant : `sr-only`, 1 px à côté) ; rendait le
  parcours e2e d'avis instable selon les arrondis de mise en page.
- Tests : 3 tests Vitest (long message, changement de conversation, Entrée / Maj + Entrée) ;
  `e2e/chat-mobile.spec.ts` (5 formats, clavier simulé, changement de conversation).

## Site : refonte du tableau de bord client (27/11/2026)

Demande de Mouss : refonte de l'espace client (`/espace/…`) d'après une maquette (1536 × 1024), **sans nouvelle
logique ni données en dur** ; Réservations, Messages et Mon compte gardés cohérents (harmonisation légère).
Branche `claude/client-dashboard-redesign`, PR vers `dev` (validée par Mouss), avec la correction de la messagerie
mobile ci-dessus. Détail, mesures et écarts :
[`docs/client-dashboard-redesign-validation.md`](../docs/client-dashboard-redesign-validation.md).

- **`ClientLayout`** : conteneur 1426 px, onglets `SpaceNav` variante `tabs` (actif sur fond sable, pastille orange
  des messages), fondu CSS au changement d'onglet. Les variantes `top` / `side` (pro, admin) ne changent pas.
- **`/espace/demandes`** (`RequestsPage`, côté client) : `ClientDashboardSummary` (`features/client-dashboard/`) =
  bannière « Bonjour {prénom} 👋 » + 3 cartes-liens (demandes en cours, réservations à venir, messages non lus),
  puis « Mes demandes » + « Nouvelle demande » (→ `/recherche`), filtres en pilule (`?onglet=` inchangé), états
  vides. `RequestCard` : grande photo, badge vérifié, statut à icône (`RequestStatusBadge size="lg"`), chevron.
  Le côté prestataire (« Demandes reçues ») garde sa page, avec le même style de cartes.
- **`bookings/lib/upcomingBookings.ts`** : la règle « réservation à venir », partagée par la page Réservations et
  le tableau de bord.
- **`app/RootRoute.tsx`** : retour en haut à chaque nouveau chemin (pas au premier chargement, pas sur « retour »,
  pas pour un filtre `?…`). Avant, une nouvelle page gardait le défilement de la précédente (ex. arrivée dans
  l'espace client défilée de 145 px après la connexion). `ScrollRestoration` de React Router écarté : il remontait
  aussi la page ~400 ms après le chargement. Tests : `window.scrollTo` remplacé par un faux dans `test/setup.ts`.
- Tests : `ClientDashboard.test.tsx` (11 tests : prénom, chiffres recalculés depuis la base, mise à jour après
  annulation, liens, filtres, carte, nouvelle demande, vide, erreur, navigation, côté pro), `upcomingBookings.test.ts` ;
  `e2e/client-dashboard.spec.ts` (mise en page, défilement en haut, navigation, filtres, détail).

## Site : refonte de la page de connexion (27/11/2026)

Demande de Mouss : refonte de `/connexion` d'après une maquette (écran partagé, 1536 × 1024), **en gardant
l’authentification simulée**. Branche `claude/login-redesign`, PR vers `dev` (validée visuellement par Mouss). Détail, mesures et écarts :
[`docs/login-page-validation.md`](../docs/login-page-validation.md).

- **Gabarit `AuthLayout`** (`features/auth/components/`) : photo à gauche sur toute la hauteur (`hero/soiree.webp`,
  titre « Trouvez le prestataire idéal pour vos événements » + 3 pastilles), formulaire à droite, sans navbar ni
  pied de page (le logo officiel ramène à l'accueil). Écran partagé dès 1024 px ; en dessous, photo en bandeau.
- **`/connexion`** : email + mot de passe via `useSignIn` (déjà simulé par MSW depuis le lot M5 ; comptes de démo :
  `Wenzee2026`), œil afficher / masquer, erreurs du serveur, état de chargement. Google / Apple : message « bientôt
  disponible » (pas d'OAuth). Les 3 comptes de démo en un clic restent sous le formulaire (mêmes libellés).
- **Nouvelles pages du site** (même faux serveur que l'app mobile) : `/inscription` (prénom, email, mot de passe,
  conditions → code `123456` → session) et `/mot-de-passe-oublie` (email → code + nouveau mot de passe → session).
  `useCompleteSignIn` : même fin pour toutes (cache vidé, session, `?retour=` ou espace du compte) ;
  `safeRedirect` refuse les 3 pages d'authentification comme destination. « S'inscrire » (navbar) → `/inscription`.
- `@afro/common` : `utils/authForms.ts` (schémas des formulaires : case « conditions » décochée au départ, code,
  confirmation du mot de passe). L'app mobile garde pour l'instant sa copie locale du schéma d'inscription.
- Tests : `authForms.test.ts`, `safeRedirect.test.ts` ; `AuthPages.test.tsx` (20 tests : validation, connexion,
  retour, erreurs, chargement, œil, Google / Apple, inscription, email pris, mot de passe oublié, navbar) ;
  `e2e/auth.spec.ts` (écran partagé, connexion par email, inscription complète) ; `a11y.spec.ts` sur les 3 pages.

## Site : refonte de la fiche prestataire (27/11/2026)

Demande de Mouss : faire de la page existante `/prestataires/:slug` (P5) une vitrine, d'après une maquette
(« Maison Naya », 1200 × 1312), **sans changer la route, les données ni la logique**. Deux maquettes dans la journée :
la 2ᵉ (retenue) met la couverture en plein écran et demande de vrais onglets. Branche
`claude/vendor-profile-redesign`, PR vers `dev` (validée visuellement par Mouss). Détail, mesures et écarts :
[`docs/vendor-profile-redesign-validation.md`](../docs/vendor-profile-redesign-validation.md).

- **Couverture** (`ProfileCover`) : photo sur toute la largeur, tout en haut, sous la **navbar transparente**
  (comme l'accueil). La page la demande par `useOverlayNavbar()` (`stores/navbarOverlay.ts`) tant que la couverture
  est affichée : une 404 garde la navbar brune. `Navbar` : la recherche compacte de l'en-tête passe dans une prop
  `withSearch` (accueil seulement). Identité (`ProviderIdentity`) posée en bas : monogramme, nom, badge, famille,
  catégories, ville, note, cœur des favoris, « Contacter le prestataire » ; « Voir toute la galerie » ouvre la
  visionneuse (`PhotoLightbox`).
- **Onglets** (`ProfileTabs`, Tabs Radix de shadcn/ui) : Présentation, Prestations, Galerie, Avis. État React dans
  la page, contenu remplacé sur place, **aucun défilement** ni ancre ; flèches du clavier. Après « Publier mon avis »
  (C6), la fiche s'ouvre sur l'onglet Avis. Présentation : texte, spécialités, encadré Capacité / Localisation /
  Réponse / Annulation, calendrier et annulation. Galerie : mosaïque + nombre de photos.
- **Contact** (`ContactPanel`) : à droite, collant sur ordinateur, présent quel que soit l'onglet ; sous le contenu
  sur téléphone. « Afficher le numéro » explique que le numéro est donné après réservation (règle n° 7, question n° 24).
- **Rien d'inventé** : monogramme (pas de logo), pas de types d'événements ; prix gardés. Retiré : la barre
  « Demander un devis » collée en bas sur téléphone. Libellés : « Formules et prix » → « Nos prestations »,
  « Demander un devis » → « Contacter le prestataire » / « Envoyer une demande » (e2e `discover`, `request`, `review`
  mis à jour). `Rating` gagne l'option `showValue`.
- Tests : `profileDisplay.test.ts` ; `ProviderProfilePage.test.tsx` (couverture, onglets, clavier, pas de
  défilement, contact persistant, galerie, avis, favoris, navbar) ; `e2e/provider-profile.spec.ts` (bords de la
  couverture, onglets sans défilement, clavier, galerie, favoris, panneau collant, téléphone).

## Branches resynchronisées (27/11/2026)

Mise à jour : la PR #63 a elle aussi été fusionnée en squash, donc la divergence est restée (et la PR #65
dev → main avait des conflits). Une nouvelle PR enregistre `main` comme ancêtre de `dev` avec
`git merge -s ours` (aucun changement de code). Elle **doit** être fusionnée avec « Create a merge commit » ;
si ce bouton n'existe pas, l'activer dans Settings → General → Pull Requests → « Allow merge commits ».

La PR #61 (dev → main) a été fusionnée en « squash » : `main` avait donc un commit que `dev` n'avait pas,
même si le code était identique. Une PR ramène `main` dans `dev` (aucun changement de code) et
[`conventions.md`](conventions.md) précise de toujours fusionner `dev` → `main` avec « Create a merge commit ».

## Test e2e « parcours 7 » fiabilisé (27/11/2026)

Le test Playwright du masquage des coordonnées échouait de temps en temps sur mobile
(par exemple sur la PR #61 dev → main) : il prenait le premier texte trouvé dans la page, qui était
parfois l'aperçu de la liste des conversations, masquée sur mobile quand un fil est ouvert.
Il cherche maintenant le message dans le fil ouvert (`region` « Conversation avec Aïssatou… »).
Aucun changement dans l'application.

## Site : refonte de la page de résultats (26/11/2026)

Demande de Mouss : refonte visuelle de la recherche des prestataires d'après une maquette (DJ, 1536 × 1024), **sans
nouvelle logique de recherche**. Branche `claude/vendor-search-redesign`, PR vers `dev` (relue par Mouss avant
l'ouverture). Validation visuelle en 3 cycles : [`docs/vendor-search-redesign-validation.md`](../docs/vendor-search-redesign-validation.md).

- **Barre du haut, `search/components/ResultsSearchBar.tsx`** : **la même recherche que l'accueil** (demande de
  Mouss) : pilule « Quoi ? / Où ? / Quand ? » (`SearchPill`) sur tablette et ordinateur, plein écran par étapes
  (`MobileSearch`) sur téléphone. Elle part des filtres de l'adresse (`draftFromFilters`) et « Rechercher » met la page
  à jour en **gardant les autres filtres** (origines, note, tri) grâce à `GuidedSearchActionContext` (l'accueil garde
  son comportement). Page catégorie : même prestation → on reste sur la page ; autre prestation → `/recherche`.
- **Colonne de filtres, `SearchFilters.tsx`** (ordinateur ≥ 1024 px), **fixe au défilement** (`sticky`, 96 px sous le
  haut pour la navbar ; elle défile en interne si l'écran est trop bas) : « Filtres » + « Réinitialiser », budget max et
  invités, origines culturelles (6 puis « Voir plus »), note minimale (Toutes / 4+ / 4,5+), pros vérifiés. Tablette et
  téléphone : même composant dans un **panneau latéral** (bouton « Filtres (n) », « Voir N résultats »).
- **Cartes, `ProviderCard.tsx`** : grande photo (338 × 372 px sur ordinateur, comme la maquette), catégorie et
  **cœur** (`FavoriteButton.tsx`) sur la photo, nom + badge vérifié, ville, note compacte (`Rating variant="compact"`),
  une phrase (`summary`), pastilles des origines. **Plus de prix ni de bouton** : toute la carte mène au profil.
  `layout="list"` : carte horizontale, photo à gauche.
- **Liste / Grille, `ViewToggle.tsx`** + store `lib/resultsView.ts` (gardé dans le navigateur, pas dans l'adresse) ;
  grille 3 colonnes (≥ 1280 px), 2 (tablette), 1 (téléphone).
- **Pagination numérotée, `Pagination.tsx`** + `lib/pageRange.ts` (« … » au-delà de 7 pages) ; même `?page=`.
- **Favoris, `stores/favorites.ts`** : dans le `localStorage` (pas d'API au MVP, question n° 23).
- **Données** : `providerCardSchema` gagne `summary` (facultatif), rempli par `summarize(bio)` (`common/utils/summarize.ts`)
  dans `toProviderCard`. Rien d'autre ne change dans l'API.
- Filtres de la maquette **non ajoutés** faute de données (distance, budget min, styles musicaux) : question n° 22.
- **Tests** : `summarize.test.ts`, `favorites.test.ts`, `pageRange.test.ts`, `Rating.test.tsx`, 9 nouveaux tests dans
  `SearchPage.test.tsx` ; `e2e/search-results.spec.ts` (grille / liste, carte, clavier, pagination, panneau mobile) ;
  `discover.spec.ts` ferme le panneau de filtres sur téléphone.

## Site : recherche guidée façon Airbnb (26/11/2026)

Demande de Mouss : « pour la barre de recherche, j'aimerais que tu t'inspires de la recherche du site Airbnb ».
On reprend le **parcours** d'Airbnb (pas son look : couleurs, icônes et typographie restent Wenzee).
Branche `claude/project-thread-em4b8u`, PR vers `dev`. Captures (PNG + GIF ordinateur et mobile) :
`/mnt/project-files/recherche-airbnb/`.

- **Tablette et ordinateur, `guided-search/SearchPill.tsx`** : pilule à trois segments « Quoi ? / Où ? / Quand ? » +
  loupe. Un clic sur un segment le met en avant (fond blanc qui **glisse** d'un segment à l'autre, `layoutId` de Motion ;
  la pilule passe en sable) et ouvre **son panneau** dessous : univers (8 tuiles) puis prestations filtrées à la frappe
  ; villes populaires ou ville tapée ; calendrier deux mois + raccourcis (« Ce samedi », « Samedi prochain », « Dans un
  mois »). Choisir passe **tout seul à l'étape suivante**. Clic dehors ou Échap : tout se referme. Croix pour effacer un
  champ. Clavier : motif « combobox » (flèches, Entrée). Demande de Mouss : à l'ouverture d'une étape, **la page
  défile en douceur pour centrer la pilule et son panneau** (jamais coupé en bas, jamais sous l'en-tête ; instantané
  avec « réduire les animations »).
- **Téléphone, `guided-search/MobileSearch.tsx`** : un grand bouton « Que recherchez-vous ? » ouvre une recherche
  **plein écran par étapes** (cartes Quoi / Où / Quand, une seule dépliée, les autres résument le choix) ; « Tout
  effacer » et « Rechercher » toujours en bas.
- **En-tête (accueil), `guided-search/HeaderSearch.tsx`** : quand la recherche du hero sort de l'écran
  (`IntersectionObserver`, store `useHeroSearchInView`), les liens de la navbar laissent la place à une **recherche
  compacte** (« Toutes les prestations | Partout | N'importe quand »). Un clic la **déplie en grand** sous la barre,
  sur l'étape cliquée, la page s'assombrit ; défiler, Échap ou clic dehors la replient. Sur téléphone et tablette :
  une loupe qui ouvre le plein écran. La navbar ne se cache pas tant que la recherche est ouverte.
- **Logique sans écran, `features/search/lib/searchDraft.ts`** : brouillon partagé entre toutes les barres (Zustand,
  pas gardé au rechargement), suggestions (accents ignorés), dates rapides, adresse des résultats. Un texte tapé sans
  choisir de catégorie devient une recherche libre `?q=`.
- Le hero passe de `overflow-hidden` à `overflow-x-clip` (+ `z-10`) pour que les panneaux puissent déborder dessous.
- **Tests** : `searchDraft.test.ts`, `GuidedSearch.test.tsx` (pilule, clavier, plein écran, en-tête),
  `e2e/guided-search.spec.ts` (ordinateur et téléphone) ; `discover.spec.ts` suit la nouvelle recherche ; les anciens
  tests de la `SearchBar` du hero sont remplacés.
- Villes proposées : liste fixe des villes de démo (question n° 21).

## Site : navbar animée au défilement (26/11/2026)

Demande de Mouss : « des animations au scroll du header ». Branche `claude/header-scroll`, PR vers `dev`.
Captures (GIF ordinateur et mobile) : `/mnt/project-files/animations-accueil/header/`.

- **`hooks/useScrollHeader.ts`** (remplace `useScrolled.ts`) : `scrolled` (on a quitté le haut de la page) et
  `hidden` (on descend au-delà de 320 px ; faux dès qu'on remonte, petits mouvements de moins de 6 px ignorés).
- **`Navbar`**, sur toutes les pages : se compacte (barre et logo plus bas), **glisse hors de l'écran en descendant**
  et revient en remontant, **fil de lecture** orange (`bg-cta`) en bas de la barre (largeur = progression dans la
  page, via `useScroll` de Motion). Reste visible si le clavier est dedans (`focus-within`) ou si le menu
  « Prestataires » est ouvert.
- **« Réduire les animations »** : la barre ne se cache jamais et rien ne glisse (`useReducedMotion`,
  `motion-reduce:transition-none`).
- Tests : `useScrollHeader.test.ts`, `Navbar.test.tsx` (barre cachée puis revenue, fil de lecture),
  `e2e/header-scroll.spec.ts` (compactage, masquage, focus clavier, mouvements réduits) ; `e2e/hero.spec.ts` défile
  de 250 px au lieu de 800 (sinon la barre se cache).

## Site : section « Comment ça marche » refaite (26/11/2026)

Demande de Mouss : « refaire la partie comment ça marche », dans le style des sections déjà refaites (maquette
`maquette-accueil/`). Branche `claude/project-thread-zs1yma`, PR vers `dev`. Captures (PNG + GIF ordinateur et
mobile) : `/mnt/project-files/animations-accueil/comment-ca-marche/`.

- **`features/home/components/HowItWorksSection.tsx`** (remplace `features/search/components/HowItWorks.tsx`) :
  surtitre entre tirets, titre « Trois étapes, _zéro prise de tête._ » souligné ocre, 3 cartes ivoire sur fond sable
  (liseré orange, grand numéro Playfair 01/02/03, icône ronde), fil pointillé qui relie les étapes (horizontal sur
  ordinateur, vertical sur téléphone), bouton « Commencer ma recherche » → `/recherche`. Textes de la maquette
  (étape 3 : « Célébrez ») dans `features/home/lib/howItWorks.ts`.
- **Animation** : les cartes montent en fondu l'une après l'autre à l'arrivée à l'écran (`whileInView`, une seule
  fois) ; léger soulèvement au survol. « Réduire les animations » : cartes affichées d'emblée (`initial={false}` :
  `MotionConfig reducedMotion="user"` coupe les déplacements mais pas les fondus).
- Même section sur la page `/comment-ca-marche`.
- **Tests** : `HowItWorksSection.test.tsx`, `e2e/how-it-works.spec.ts`. `src/test/setup.ts` ajoute un faux
  `IntersectionObserver` (absent de jsdom, utilisé par `whileInView`).

## Branche `dev` et production (26/11/2026)

Demande de Mouss : « faire les dev sur une branche dev, la main servira de prod ».

- Branche **`dev`** créée depuis la dernière version de `main` (`9ae6ecd`) et poussée.
- Désormais, toutes les PR partent de `dev` et ciblent `dev` ; `dev` → `main` seulement quand Mouss le demande
  (règle détaillée : [`conventions.md`](conventions.md#branches-règle-de-mouss-26112026)).
- CI (`.github/workflows/ci.yml`) : lancée aussi à chaque push dans `dev`.
- Ménage du 26/11/2026 : les 13 branches déjà fusionnées sont à supprimer (par Mouss) ; ensuite, chaque branche
  est supprimée après la fusion de sa PR ([`conventions.md`](conventions.md)).
- Réglages GitHub et Vercel à faire par Mouss : voir « Ce que Mouss a à faire » dans
  [`questions-ouvertes.md`](questions-ouvertes.md).

## Données de démo : toutes les catégories (25/11/2026)

Demande de Mouss : « il me faudrait toutes ces catégories », d'après une capture du méga-menu d'un annuaire américain
de prestataires afro. 🔍 Branche `claude/project-thread-x72gw4`, à relire.

- **`packages/common/src/mocks/seed/catalogue.ts`** : 8 groupes et 50 sous-catégories, en français et adaptés à la
  France (détail et correspondance des anciens slugs : [`donnees-demo.md`](donnees-demo.md)). Format compact
  (`CATEGORY_GROUPS`) aplati en `seedCategories`.
- **11 prestataires ajoutés** pour que chaque groupe ait des résultats (37 au total, 33 publiés).
- **Clé du localStorage passée en `v2`** : sans ça, les navigateurs (site Vercel compris) gardaient l'ancien jeu.
- **Web** : rien à coder, le menu « Prestataires », la recherche et les pages catégorie lisent les catégories de l'API.
  Seuls les slugs des 8 catégories de l'accueil (`homeCategories.ts` : raccourcis du hero et mosaïque) suivent les nouveaux noms (Show → `musique-animation`,
  Beauté → `beaute-soins`, Mode → `mode-tenues`, Décoration → `deco-location`). Le méga-menu n'est pas codé.
- **Mobile** : 8 icônes (`categoryIcons.ts`, 4 nouvelles dessinées dans le même style), traductions anglaises des
  groupes (`i18n/en.ts`), photos de l'étape « Quoi ? » renommées par slug + Mode (recadrée depuis la maquette) ; les 3
  groupes sans photo affichent leur icône (question n° 18).
- **Tests** : `buildSeed.test.ts` (8 groupes, slugs uniques, toutes les catégories des prestataires existent),
  `search.test.ts` (chaque groupe a un prestataire publié), e2e `discover.spec.ts` (page « Photo & vidéo »),
  `search.test.tsx` mobile (icône à la place de la photo) ; les tests qui comptaient les résultats (22 → 33) ou citaient
  les anciens noms suivent.

## Site en ligne (Vercel)

Le 25/11/2026, Mouss a déployé `apps/web` sur Vercel : les pages étaient vides. Cause : Vercel construit en
mode « production », qui ne lit pas `.env.development`, donc `VITE_USE_MOCKS` était absent et MSW ne
démarrait pas (les appels `/api` partaient vers un serveur qui n'existe pas).

- `apps/web/.env.production` : `VITE_USE_MOCKS=true` tant que le back-end Supabase n'existe pas
  (test : `src/lib/envProduction.test.ts`). Le jour du back-end : `VITE_USE_MOCKS=false` dans les variables
  du projet Vercel (elles passent avant le fichier) ou dans ce fichier.
- `apps/web/vercel.json` : toutes les URL renvoient vers `index.html` (sinon un rechargement sur
  `/recherche` donne une 404). Les vrais fichiers (`mockServiceWorker.js`, `assets/`) restent servis tels quels.
- Les données fictives vivent dans le navigateur de chaque visiteur : ce qu'il modifie n'est vu que par lui.

## Lots

| Lot | Sujet                                                                               | État        | PR  |
| --- | ----------------------------------------------------------------------------------- | ----------- | --- |
| 0   | Socle du monorepo + CI                                                              | ✅ fusionné | #1  |
| 1   | Cœur partagé : schémas, règles, base mockée, dossier `agents/`                      | ✅ fusionné | #2  |
| 2   | Design system, layouts, connexion de démo                                           | ✅ fusionné | #3  |
| 3   | Découvrir : accueil, recherche, catégories, profil                                  | ✅ fusionné | #4  |
| 4   | Demander un devis + messagerie                                                      | ✅ fusionné | #5  |
| 5   | Devis et réservation → **jalon A** (démo cliquable, s'arrêter pour que Mouss teste) | ✅ fusionné | #6  |
| 6   | Avis : laisser un avis (C6), avis reçus (S8)                                        | ✅ fusionné | #7  |
| 7   | Devenir prestataire (P6), onboarding en étapes (S1), modifier mon profil (S7)       | ✅ fusionné | #8  |
| 8   | Admin minimal : profils à valider, signalements, utilisateurs                       | ✅ fusionné | #9  |
| 9   | Mon compte (C8), pages de contenu (P7), SEO, accessibilité → **jalon B**            | ✅ fusionné | #10 |
| 10  | Supabase : remplacé par les PR S0 → S12 (voir « Back-end Supabase » plus haut)      | 🔄 en cours |     |
| 11  | Emails + bêta → jalon C                                                             |             |     |

## Application mobile (en préparation)

Ordre voulu par Mouss : site mocké (fait) → **app mobile** → back-end Supabase en dernier.

- Maquette mobile validée « pour le moment » le 23/11/2026 : `/mnt/project-files/maquette-mobile/`.
- Plan en 7 sprints et 16 petits lots (M0 → M16), une PR par lot : [`sprint-mobile.md`](sprint-mobile.md).
  Plan fusionné (#15). « Go M1 » donné par Mouss le 23/11/2026.

| Lot  | Sujet                                      | État                                                             |
| ---- | ------------------------------------------ | ---------------------------------------------------------------- |
| M0   | Sprint planning                            | ✅ fusionné #15 (+ #16)                                          |
| M1   | Squelette Expo + monorepo + tests + CI     | ✅ fusionné #17 (testé par Mouss sur son téléphone avec Expo Go) |
| M2   | Thème NativeWind + composants de base      | ✅ fusionné #18                                                  |
| M3   | Données mockées sur téléphone              | ✅ fusionné #19                                                  |
| M4   | Onglets + splash animé + icône             | ✅ fusionné #20                                                  |
| M4b  | Barre d'onglets en verre rétractable       | ✅ fusionné #21                                                  |
| M5   | Connexion et inscription simulées          | ✅ fusionné #22                                                  |
| M6   | Accueil (P1)                               | ✅ fusionné #23                                                  |
| M6c  | Thème sombre / clair                       | ✅ fusionné #25                                                  |
| M6b  | Traduction anglaise                        | ✅ fusionné #26                                                  |
| M6d  | Loader Wenzee (logo du splash)             | ✅ fusionné #27                                                  |
| M7   | Recherche façon Airbnb                     | ✅ fusionné #28 (+ correctif encoche #29)                        |
| M8   | Profil prestataire (P5)                    | ✅ fusionné #30                                                  |
| M9   | Demande de devis en 3 étapes (C1)          | ✅ fusionné #31                                                  |
| M10  | Mes demandes et messagerie (C2, C4)        | ✅ fusionné #32                                                  |
| M11  | Devis et réservations (C3, C5)             | ✅ fusionné #33                                                  |
| M12a | Laisser un avis (C6)                       | ✅ fusionné #34                                                  |
| M12b | Compte (C8)                                | ✅ fusionné #35                                                  |
| M13  | Bascule pro et tableau de bord (S2)        | ✅ fusionné #36                                                  |
| M14a | Demandes reçues et messagerie pro (S3, S5) | ✅ fusionné #37                                                  |
| M14b | Envoyer un devis (S4)                      | ✅ fusionné #38                                                  |
| M15a | Agenda pro (S6)                            | ✅ fusionné #39                                                  |
| M15b | Profil pro et avis reçus (S7, S8)          | ✅ fusionné #40                                                  |
| M15c | Modifier son profil dans l'app (S7)        | ✅ fusionné #41                                                  |

## Site : pied de page unique (25/11/2026)

Demande de Mouss, d'après sa maquette. 🔍 Branche `feat/web-footer`, à relire. Validation :
[`docs/footer-validation.md`](../docs/footer-validation.md).

- `SiteFooter` dans les 4 gabarits : marque + réseaux sociaux, Découvrir, Je suis, Aide & Support, Restez informé,
  barre légale. 5 colonnes à partir de 1400 px, disposition tablette en dessous, 2 colonnes puis 1 sur mobile.
- Réseaux sociaux non cliquables (pas encore de comptes) ; lettre d'information sans back-end (message honnête) ;
  nouvelle page `/contact` « bientôt disponible » (question n° 17).
- Tests : `SiteFooter.test.tsx`, `e2e/footer.spec.ts` ; tests du logo et des pages légales adaptés.
- Au passage (demande de Mouss) : **pagination et bouton pause du carrousel du hero retirés** ; le défilement
  automatique, la pause au survol et le balayage restent (`docs/hero-integration-validation.md`, section 9).

## Site : la navbar du hero sur toutes les pages (25/11/2026)

Demande de Mouss. Validation : [`docs/navbar-validation.md`](../docs/navbar-validation.md).

- Les 4 gabarits (public, client, pro, admin) utilisent `Navbar` ; `AppHeader` est supprimé.
- Accueil : inchangé (transparente puis floutée). Ailleurs : collée en haut, fond brun dès le départ.
- Espaces : badge « Espace client / pro / Admin », bascule de mode (texte court jusqu'à 1280 px), menu du compte
  (prénom à partir de 1280 px). « Se connecter » ramène à la page en cours.
- « Prestataires » est souligné sur la recherche, les catégories et les profils.
- Tests : `Navbar.test.tsx` (autres pages, espace pro, lien actif), `auth.test.tsx`, `Brand.test.tsx` (logo clair).

## Site : section « Pourquoi Wenzee » (26/11/2026)

Demande de Mouss : « passe à la suite de l'accueil ». Reprise de la maquette `/mnt/project-files/maquette-accueil/`. 🔍 PR ouverte vers `dev`.

- Sous « Comment ça marche » (`features/home/components/WhyWenzeeSection.tsx`) : photo de fête à gauche (cadre ocre
  décalé), à droite surtitre « Pourquoi Wenzee », titre « Le lien entre **nos talents** et vos moments. », texte de
  mission, citation, lien « Découvrir notre mission » → `/comment-ca-marche`. Empilé sous 1024 px. Fond ivoire.
- Photo : `public/images/hero/celebration.webp` (déjà utilisée par le hero et la mosaïque), avec `srcSet`.
- Tests : `WhyWenzeeSection.test.tsx`, `e2e/why-wenzee.spec.ts` (côte à côte / empilé, photo chargée, pas de débordement).
- Suite de la maquette : le journal attend la réponse de Mouss (articles fictifs ou pas).

## Site : section « Prestataires à la une » (26/11/2026)

Demande de Mouss : refaire cette section « en se basant sur les sections du dessus » (hero, univers, deux façons).
Maquette d'ensemble inspirée de la structure d'afropro.com : `/mnt/project-files/maquette-accueil/`. ✅ Fusionné (#51).

- 4ᵉ section de l'accueil (`features/home/components/FeaturedProvidersSection.tsx`) : même grammaire que les sections
  au-dessus (surtitre entre tirets, titre Playfair « Des talents qui font **la différence.** » souligné ocre,
  bouton « Voir tous les prestataires » → `/recherche`). Fond ivoire (alterne avec le sable de la section précédente).
- Grille 1 / 2 / 4 colonnes (8 prestataires). Nouvelle carte `FeaturedProviderCard` : photo 4:3 avec zoom au survol,
  catégorie en pastille soleil, « Pro vérifié », nom en Playfair, ville, note, prix. Si la photo ne charge pas :
  dégradé + initiale. `ProviderCard` (résultats de recherche) reste inchangée.
- Tests : `FeaturedProvidersSection.test.tsx` (déplacés depuis `HomePage.test.tsx`), `e2e/featured.spec.ts`
  (4 par ligne sur ordinateur, empilées sur téléphone, pas de débordement, clic vers le profil).
- Correctif au passage : `UserTypesSection.test.tsx` attend la navigation (`waitFor`), il échouait déjà sur `dev`.
- À trancher plus tard : les photos de couverture de démo viennent de picsum.photos (photos aléatoires, pas « afro »).

## Site : section « Deux façons d'utiliser Wenzee » (25/11/2026)

Demande de Mouss, d'après sa maquette. ✅ Fusionné (#47). Méthode et cycles :
[`docs/user-types-section-validation.md`](../docs/user-types-section-validation.md).

- 3ᵉ section de l'accueil, sous « Explorez nos univers » : en-tête centré, deux cartes côte à côte (≥ 1024 px),
  **sans aucune photo** (illustrations vectorielles à partir des icônes lucide).
- Carte « Pour les prestataires » : « Référencer mon activité » → `/devenir-prestataire` ; « Déjà inscrit ? Se
  connecter » → `/connexion?retour=%2Fpro`. Carte « Pour les particuliers » : « Organiser mon événement » →
  `/recherche` ; connexion → `/connexion`.
- Données : `features/home/lib/userTypes.ts` ; composants `UserTypesSection`, `UserTypeCard`, `UserTypeIllustration`.
- **Fonds unis** (demande de Mouss) : cette section en sable clair (`bg-muted`), « Explorez nos univers » en ivoire,
  sans motifs ni cercles décoratifs.
- Tests : `UserTypesSection.test.tsx`, `e2e/user-types.spec.ts` ; `e2e/auth.spec.ts` cherche maintenant « Se
  connecter » en nom exact (les cartes ont des liens « Déjà inscrit ? Se connecter »).

## Site : section « Explorez nos univers » (25/11/2026)

Demande de Mouss, d'après sa maquette. ✅ Fusionné (#46). Méthode et cycles :
[`docs/categories-section-validation.md`](../docs/categories-section-validation.md).

- 2ᵉ section de l'accueil, sous le hero : texte éditorial à gauche (« Découvrez nos univers événementiels »,
  bouton « Voir toutes les catégories » → `/recherche`), **mosaïque photo asymétrique** à droite (8 cartes, DJ en grand).
- Cartes : photo pleine carte, dégradé, nom ; survol = carte soulevée + zoom léger ; lien vers `/recherche?categorie=…`.
- Données : `features/home/lib/homeCategories.ts` (source unique des 8 catégories, aussi utilisée par le hero) et
  `lib/categoryMosaic.ts` (photo, cadrage, place de chaque carte).
- Photos : `public/images/categories/` (vignettes de l'app) + photos du hero. **Pas de photo de DJ ni de mode** :
  provisoires (question n° 16).
- Tests : `ExploreCategoriesSection.test.tsx`, `e2e/explore.spec.ts`.

## Site : hero plein écran de l'accueil (25/11/2026)

Demande de Mouss, d'après sa maquette (image jointe à sa demande, non versionnée). ✅ Fusionné (#44). Méthode et bilan de chaque cycle : [`docs/hero-integration-validation.md`](../docs/hero-integration-validation.md).

- **Navbar de l'accueil** (`components/layout/Navbar.tsx`) : transparente sur la photo au chargement, puis collée en haut
  avec un fond brun translucide flouté dès qu'on défile (`hooks/useScrollHeader.ts`). Accueil, Prestataires (menu des
  catégories), Événements, Offres & Deals, Notre mission (→ `/comment-ca-marche`), Se connecter, S'inscrire
  (→ connexion de démo) ; connecté : « Mon espace » + menu du compte. Sur téléphone et tablette : menu latéral.
  Les autres pages publiques gardent `AppHeader`.
- **Hero** (`features/home/`) : photo en fond en carrousel (3 ambiances, fondu, zoom lent, auto toutes les 6 s, pause
  pendant les interactions et bouton pause, points + flèches clavier + balayage), titre « Trouvez les talents qui
  subliment vos événements. », `SearchBar` flottante (remplace `HeroSearchForm`), 8 catégories populaires vers la
  recherche filtrée, décor SVG (losanges, vague ivoire et bandes wax).
- `prefers-reduced-motion` : ni défilement automatique, ni zoom, ni fondu.
- **Logo** : `<Logo variant="light" />` = la version claire déjà utilisée par l'app (`public/wenzee-logo-light.svg`).
- **Photos** : `public/images/hero/` (WebP) : mariage, soirée, célébration (3ᵉ photo fournie par Mouss le 25/11).
- **Ajustement du 25/11** (retour de Mouss) : navbar plus compacte, sur une seule ligne de 1024 à 1920 px ; recherche
  ramenée à 1120 × 84 px (détail : section 6 de `docs/hero-integration-validation.md`).
- **Texte et recherche centrés** (demande de Mouss, 25/11) : sur desktop, la photo occupe tout le fond avec un voile
  centré (section 7).
- **Cœur « Favoris » retiré de la navbar** (demande de Mouss, 25/11) : `/favoris` reste accessible depuis le menu mobile.
- **Pages « bientôt disponible »** : `/evenements`, `/offres`, `/favoris` (`features/static/pages/ComingSoonPages.tsx`).
  Mise à jour 02/12/2026 : `/favoris` est une vraie page, « Favoris » remplace « Offres & Deals » dans la navbar.
- **Tests** : `useCarousel.test.ts`, `HeroSection.test.tsx`, `Navbar.test.tsx` ; e2e `hero.spec.ts` ; `HomePage.test.tsx`,
  `auth.test.tsx`, `auth.spec.ts`, `discover.spec.ts`, `home.spec.ts` et `a11y.spec.ts` suivent les nouveaux textes.

## Ce que contient le lot M15c

M15c « sans les photos » (choix recommandé à Mouss) : les sections du profil se modifient dans l'app ;
les photos restent sur le site (l'envoi d'images depuis le téléphone viendra plus tard).

- **Formulaires partagés** : `profileForms.ts` passe du site à `packages/common/src/utils/` (comme `quoteForm`),
  avec ses messages dans `profileFormMessages` (traduits en anglais via `errorKeyOf`). Le site l'importe de
  `@afro/common` : mêmes règles et mêmes messages sur le site et dans l'app.
- **Mon profil** : les lignes Présentation, Formules, Zone, Annulation et Informations légales s'ouvrent dans l'app ;
  seule la ligne Photos ouvre encore le site.
- **`/pro/modifier/[section]`** (`EditProfileSectionScreen`, sections `presentation`, `zone`, `annulation`, `legal`) :
  - Présentation : nom commercial, bio (compteur), catégories (5 max), origines (5 max), langues ;
  - Zone et capacité : ville, code postal, rayon de déplacement, réservations max par jour ;
  - Annulation : les 3 politiques en cartes, avec leurs règles de remboursement ;
  - Infos légales : statut et SIRET (14 chiffres, espaces tolérés).
  - « Enregistrer » en bas, toujours visible ; les erreurs s'affichent après le premier essai ; une fois enregistré,
    retour à « Mon profil ».
- **`/pro/formules`** (`OfferingsScreen`) : la liste des formules (prix, catégorie, invités, « Masquée »),
  « Ajouter une formule », « Modifier », « Supprimer » avec confirmation.
- **`/pro/formules/[id]`** (`OfferingFormScreen`, `nouvelle` pour ajouter) : catégorie, titre, description,
  type de prix, prix en euros (« 28,50 », enregistré en centimes, caché si « sur devis »), invités min / max, visible.
- **Tests** : `profileEdit.test.tsx` (chaque section : erreur puis enregistrement ; ajouter, modifier, supprimer une
  formule), `profileEdit.test.ts`, `formErrors.test.ts` ; les tests de `profileForms` ont suivi le fichier dans common.

## Ce que contient le lot M15b

- **L'onglet Profil** (`ProProfileScreen`, maquette S7) :
  - l'aperçu de sa carte dans la recherche (`ProviderCard preview`, qui ne s'ouvre pas) et l'état du profil ;
  - la note « en pause » ou « corrections demandées », et « Terminer mon inscription sur le site » si besoin ;
  - les sections : **Avis reçus** (pastille « N sans réponse ») s'ouvre dans l'app ; Présentation, Formules (nombre),
    Photos (nombre), Zone, Annulation et Informations légales **s'ouvrent sur le site** pour l'instant
    (`SITE_PAGES.providerProfile`) : elles arrivent dans l'app au lot M15c ;
  - **« Profil visible »** : un interrupteur qui met en pause (ou réactive) le profil ;
  - « Voir ma page publique » (si en ligne) et « Revenir en mode client ».
- **Avis reçus** (`/pro/avis`, `ReceivedReviewsScreen`, S8) : la note (règle n° 8), chaque avis avec ses sous-notes,
  et la **réponse publique**, obligatoire et unique (`reviewReplyMessages`, traduit).
- L'écran provisoire `ProSoonScreen` est supprimé : tous les onglets pro sont remplis.
- **Tests** : `proProfile.test.tsx` (aperçu et sections, section ouverte sur le site, pause puis réactivation,
  répondre à un avis).

## Ce que contient le lot M15a

M15 est découpé en petites PR : **M15a, l'agenda** (S6), **M15b, le profil pro** (S7), puis **M15c, modifier les
sections du profil dans l'app**.

- **L'onglet Agenda** (`AgendaScreen`, maquette S6), mêmes règles que la page Agenda du site :
  - le mois en grand, avec les flèches (on ne remonte pas avant le mois en cours) ;
  - **réservé** (fond terre) : toucher le jour ouvre la demande, qui montre maintenant « La réservation » (adresse,
    montants, politique) en lecture seule (`BookingPanel side="provider"`) ;
  - **bloqué** (barré) : toucher le libère ; **libre** : toucher le bloque. Les jours passés ne se touchent pas ;
  - dessous : les réservations du mois, puis **« Réservations max par jour »** (1 à 20, règle n° 3), avec
    « Enregistrer » qui n'apparaît qu'après un changement.
- VoiceOver lit l'état de chaque jour et ce que fait le toucher (« samedi 19 décembre 2026, libre, toucher pour
  bloquer »).
- Codes d'erreur du serveur traduits : `already_blocked`, `booked_date`, `not_provider`, `not_found`,
  `invalid_input`.
- **Tests** : `agenda.test.tsx` (bloquer puis libérer, jour réservé → la demande, réglage max par jour).

## Ce que contient le lot M14b

- **Le formulaire de devis passe dans common** (`packages/common/src/utils/quoteForm.ts`, avec `money.ts` :
  `eurosToCents`, `centsToEuros`) : le site et l'app ont les mêmes règles et les mêmes calculs (`liveTotals`,
  `initialQuoteForm`, `toCreateQuoteInput`). Ses messages (`quoteFormMessages`) sont traduits via `errorKeyOf`. Le
  site importe désormais tout ça depuis `@afro/common`.
- **« Nouveau devis »** (`/pro/devis/[id]`, `QuoteFormScreen`, maquette S4), ouvert par le bouton « Envoyer un devis »
  du détail de la demande (ou « Nouvelle version du devis ») :
  - les lignes, ajoutées une à une : libellé, quantité × prix unitaire, total de la ligne, poubelle pour l'enlever ;
  - l'acompte en %, la validité (7, 14 ou 30 jours, la date s'affiche), des conditions facultatives ;
  - **en bas, toujours visibles** : le total et l'acompte calculés en direct, et « Envoyer » ;
  - pour négocier, la nouvelle version **reprend les lignes de la précédente**, qui est remplacée.
- Après l'envoi : retour au détail (`router.dismissTo`, avec `?sent=1`) qui annonce « Devis envoyé ! ». Le client
  voit le devis dans la conversation, avec « Accepter le devis » (lot M11).
- **Tests** : `quoteForm.test.tsx` (erreurs, total 3 150 € et acompte 945 € comme la maquette, envoi vu côté client,
  nouvelle version, demande close) ; les tests unitaires du calcul ont suivi le formulaire dans common.

## Ce que contient le lot M14a

M14 est découpé en deux petites PR : **M14a, les demandes reçues et la messagerie pro**, puis **M14b, envoyer un
devis** (S4).

- **Les onglets pro passent dans une pile** : `app/pro/_layout.tsx` est une pile (Stack), les 5 onglets sont dans
  `app/pro/(tabs)/` (les adresses ne changent pas : `/pro`, `/pro/demandes`…). Ça permet d'ouvrir un détail
  **par-dessus** les onglets, sans la barre : `/pro/demande/[id]` et `/pro/conversations/[id]`.
- **Demandes reçues** (onglet Demandes, S3) : le même écran que « Mes demandes » du client, avec `side="provider"` :
  titre « Demandes reçues », une carte par client (avatar, « Aïssatou D. »), le badge d'urgence du tableau de bord,
  onglets En cours / Réservées / Archivées. Une demande du tableau de bord s'ouvre aussi en la touchant.
- **Le détail d'une demande** (`ProRequestDetailScreen`) : le client et la date de réception, l'événement (avec
  « Organisé » : particulier ou entreprise), son message, **la disponibilité vérifiée** (« Tu es libre ce jour-là »
  ou non, lue dans les jours indisponibles, comme la recherche), le dernier devis envoyé, la date d'expiration.
  En bas : **Message** et **Décliner**.
- **Décliner** (`DeclineRequestSheet`) : un panneau du bas, trois motifs proposés à toucher ou un motif libre,
  obligatoire (`quoteRequestMessages.declineReasonRequired`, traduit). Le client lit le motif dans la conversation.
- **Messagerie pro** (S5) : la liste et la conversation du client, avec `side="provider"` (nom du client, pas de
  boutons Accepter / Refuser sous les devis). Pastille des non-lus sur l'onglet Messages pro
  (`useUnreadMessages(side)`, qui remplace `useClientUnreadCount`).
- Correctif M13 : le nom du client s'affichait avec deux points (« D.. ») ; `clientName` le corrige.
- **Tests** : `proRequests.test.tsx` (liste, détail, jour pris, décliner, répondre, devis sans boutons) et
  `clientName.test.ts`.

## Ce que contient le lot M13

- **La bascule client ↔ pro** : dans Compte, un prestataire voit « Passer en mode pro » (les autres gardent
  « Devenir pro », qui ouvre le site). Le mode est retenu (`src/stores/mode.ts`, `wenzee:mode`) : en rouvrant l'app,
  un prestataire en mode pro arrive directement sur son tableau de bord. « Revenir en mode client » est dans l'onglet
  Profil pro.
- **La barre d'onglets brune** (`app/pro/_layout.tsx`, `ProTabsLayout`) : la même barre en verre, variante `pro`
  (brun fumé dans les deux thèmes, pour savoir où l'on est). Onglets Tableau, Demandes (pastille = demandes à
  traiter), Messages, Agenda, Profil. Les adresses sont `/pro`, `/pro/demandes`… Garde `ProOnly` : il faut être
  connecté **et** prestataire.
- **Le tableau de bord** (`/pro`, `DashboardScreen`) : bonjour, nom de l'activité et statut du profil ; les
  3 chiffres (demandes à traiter, réservations à venir, note) ; « À traiter » : demandes en attente triées par
  expiration, badge rouge « Expire dans N j » à 2 jours ou moins (`requestUrgency.ts`) ; « Prochaines dates ».
  Données : `GET /api/me/provider/dashboard` (`useProviderDashboard`, comme sur le site).
- Demandes et Messages pro arrivent en M14, Agenda et Profil en M15 : ces onglets affichent « Bientôt ».
- **Tests** : `pro.test.tsx` (bascule réservée aux prestataires, chiffres et demandes affichés, retour client) et
  `requestUrgency.test.ts`.

## Ce que contient le lot M12b

- **L'onglet Compte** (C8, `src/features/account/AccountScreen.tsx`) :
  - En haut : l'avatar, le nom et l'email.
  - **L'encart brun** : « Tu es prestataire ? Devenir pro » ouvre la page « Devenir prestataire » du site (l'inscription
    pro se fait là-bas). Pour un prestataire : « Passer en mode pro » (depuis M13).
  - **Mes informations** (`/mon-compte/informations`) : prénom, nom, téléphone vérifié (l'email ne se change pas
    encore), « Enregistrer » ; puis **« Supprimer mon compte »** avec confirmation. Le serveur anonymise le compte
    (question n° 7) et refuse s'il reste une réservation à venir (message traduit). Supprimé : déconnecté, retour à
    l'accueil.
  - **Notifications** (`/mon-compte/notifications`) : pour chaque sujet (demandes et devis, messages, réservations,
    nouveautés), un interrupteur par canal (email, SMS, notification). Rien n'est envoyé en démo.
  - **Apparence** (Automatique / Clair / Sombre) et **Langue** (Automatique / Français / English) dans un panneau du
    bas (`ChoiceSheet`). Les deux choix sont **gardés sur le téléphone** (`themeStore`, `i18n/languageStore`, rechargés
    au démarrage dans `prepareDemoData`).
  - **Aide et FAQ** et les **pages légales** (CGU, confidentialité, mentions légales) ouvrent les pages du site : un
    seul texte à tenir à jour, et les textes juridiques sont encore provisoires (question n° 6).
  - **Réinitialiser les données de démo** avec confirmation (`resetDemoData` : la base repart du jeu de démo ; un
    compte créé pendant les essais est déconnecté). **Se déconnecter**.
- L'adresse du site est dans `src/lib/site.ts` (`EXPO_PUBLIC_SITE_URL`, sinon l'adresse fictive
  `https://wenzee.example`, **à changer** quand le site aura son domaine, question n° 14).
- **Partagé avec le site** : le formulaire du compte (`accountFormSchema`, `accountDefaults`, `toUpdateMeInput`, les
  clés des notifications) passe dans `packages/common/src/utils/accountForm.ts`. Les messages `userMessages` (nom,
  téléphone) sont traduits.
- Pas fait : la ligne « Mes avis » de la maquette (la liste de mes avis laissés), pas prévue dans le lot ; à ajouter
  si tu la veux.
- Textes : `account.*` et les codes d'erreur de suppression dans `apiErrors`.
- Tests : 267 tests mobiles. `account.test.tsx` (qui je suis et liens vers le site, apparence et langue, réinitialiser,
  modifier mes informations, notifications, suppression refusée puis acceptée), `demoData.test.ts` (réinitialisation)
  et `languageStore.test.ts`.
- **Jalon M1** : avec ce lot, tout le parcours client est là. C'est le moment de tester sur ton téléphone.

## Ce que contient le lot M12a

M12 est découpé en deux petites PR : **M12a, laisser un avis**, puis **M12b, le compte**.

- **Laisser un avis** (C6, `src/features/reviews/LeaveReviewScreen.tsx`), à l'adresse `/avis/[id]` (id = la
  réservation), ouvert par « Laisser un avis » dans Mes réservations (M11).
  - En haut : le prestataire et la date de l'événement.
  - **Ta note générale** : 5 grandes étoiles faciles à toucher (`src/components/StarRatingInput.tsx`, un groupe de
    boutons radio pour VoiceOver), et le mot qui va avec (« Très bien »). Obligatoire.
  - **Détails (facultatif, les trois ou aucun)** : qualité, ponctualité, rapport qualité-prix, en petites étoiles.
  - **Ton commentaire** (facultatif), public avec le prénom et l'initiale du nom.
  - « Publier mon avis » : « Merci ! Ton avis est publié. » et un bouton vers le profil du prestataire. Le serveur
    recalcule sa note (règle n° 8) et le bouton disparaît de Mes réservations.
  - **Règle n° 6** vérifiée avant le formulaire (`canReviewBooking`) : avant l'événement ou avis déjà donné, l'écran
    explique pourquoi au lieu du formulaire.
- **Partagé avec le site** : le formulaire (`reviewFormSchema`, `initialReviewForm`, `toCreateReviewInput`) passe de
  `apps/web/src/features/reviews/lib/reviewForm.ts` à `packages/common/src/utils/reviewForm.ts`, avec ses messages
  dans `reviewMessages` (traduits dans l'app).
- Textes : `review.*` et les codes d'erreur des avis dans `apiErrors`.
- Tests : 258 tests mobiles. `reviews.test.tsx` (note obligatoire, sous-notes « les trois ou aucune », avis enregistré
  et note du prestataire recalculée, lien vers le profil ; pas de formulaire avant l'événement ; réservation
  inconnue). Le test du formulaire passe dans `packages/common`.

## Ce que contient le lot M11

- **Accepter ou refuser un devis** (C3, `src/features/bookings/QuoteActions.tsx`) : sous le dernier devis, dans le
  détail d'une demande **et** dans le fil de la conversation, « Refuser » et « Accepter le devis ». Rien ne s'affiche
  si le devis n'attend plus de réponse (remplacé, expiré, déjà accepté).
  - « Refuser » demande une confirmation sur place ; la demande reste ouverte pour une nouvelle version.
  - « Accepter le devis » ouvre un **panneau du bas** (`src/components/BottomSheet.tsx`, maquette C3) : prestataire et
    total, acompte, **adresse de l'événement** (révélée au prestataire seulement maintenant), **conditions
    d'annulation** (lues sur le profil complet), **case à cocher obligatoire**, « Le paiement se fait directement avec
    le prestataire », puis « Accepter et réserver ». Le serveur applique la règle n° 5 (`canAcceptQuote`) : ses refus
    s'affichent traduits (`apiErrors.quote_expired`…).
  - Une fois accepté : « Réservation confirmée ! » et la section **Ma réservation** dans le détail.
- **Ma réservation** (`BookingPanel`, dans `/demande/[id]`) : adresse, total, acompte, politique d'annulation, et
  « Annuler la réservation » (avant le jour J). Avant de confirmer, l'app affiche **ce que prévoit la politique**
  (règle n° 9, `computeCancellationRefund` : « L'événement est dans 18 jours : 50 % de l'acompte… »), et demande un
  motif.
- **Mes réservations** (C5, `/reservations`, bouton « Mes réservations » en haut de l'onglet Demandes) : deux onglets.
  - **À venir** (la plus proche d'abord) : grande photo, badge « Confirmée », prix, « sam. 12 déc. · dans 18 jours »,
    adresse, boutons « Message » (le fil) et « Annuler » (le détail, où se trouve l'annulation).
  - **Passées** (annulées comprises) : une ligne, et **« Laisser un avis »** seulement si c'est permis (règle n° 6,
    `canReviewBooking` : après l'événement, un seul avis). Sinon « Avis laissé : 4/5 ».
  - « Laisser un avis » ouvre `/avis/[id]` (le formulaire arrive en M12a).
- `bookings/bookingStatus.ts` : à venir ou passée, annulable ou non, badge traduit (`bookingStatus.*`).
- La case à cocher (`Checkbox`) passe de `features/auth/components/` à `src/components/` : elle sert maintenant à deux
  endroits.
- Les messages des schémas `acceptQuoteMessages` (schemas/quote.ts) et `cancelBookingMessages` (schemas/booking.ts)
  sont sortis en constantes pour être traduits (`errors.*`), comme ceux de la demande de devis.
- Textes : `quoteCard.*` (accepter, refuser), `acceptQuote.*`, `cancellationPolicies.*`, `bookings.*`,
  `bookingStatus.*`, et les codes d'erreur d'acceptation et d'annulation dans `apiErrors`.
- **Pas encore là** : le téléphone du prestataire après réservation (maquette C5). L'API ne le renvoie pas encore
  (question n° 13).
- Tests : 255 tests mobiles. `bookings.test.tsx` (accepter avec adresse et case obligatoires puis réservation créée,
  refuser avec confirmation, boutons dans la conversation, réservations à venir / passées et « Laisser un avis »,
  pas de bouton si l'avis existe, annulation avec motif et remboursement affiché, liste vide) et
  `bookingStatus.test.ts`.

## Ce que contient le lot M10

- **Messagerie** (C4, `src/features/messaging/`) :
  - L'onglet **Messages** : une conversation par demande, la plus récente en haut, l'aperçu du dernier message
    (« Toi : … » si c'est le mien), et la pastille soleil des non-lus (aussi sur l'onglet, déjà là depuis M4).
    Tirer vers le bas recharge ; sans conversation, un état vide renvoie vers la Recherche.
  - Le **fil** (`/conversations/[id]`, par-dessus les onglets) : en-tête avec le prestataire, l'événement et le badge
    de la demande ; les messages (les miens à droite en terre), les messages automatiques au centre, et **les devis
    dans le fil** (`QuoteCard` : lignes, total, acompte ; accepter et refuser depuis M11). Les coordonnées masquées par le
    serveur (règle n° 7) s'affichent en pastille « coordonnées masquées », avec « Les coordonnées s'affichent après
    la réservation ». La zone d'écriture reste collée au clavier ; une demande close ferme la conversation.
  - Rafraîchi toutes les 7 s (`MESSAGING_REFRESH_MS`, comme le site) ; le fil est marqué lu à l'ouverture.
  - « Ouvrir la conversation » (fin de la demande de devis, M9) ouvre maintenant le bon fil.
- **Mes demandes** (C2, `src/features/requests/`) :
  - L'onglet **Demandes** : trois onglets « En cours · 3 », « Réservées · 1 », « Terminées » (`requestTab`), une carte
    par demande (photo, prestataire, badge, « Mariage · sam. 12 déc. · 120 invités », total du devis).
  - Le **détail** (`/demande/[id]`) : badge, événement, lieu, budget, mon message, le dernier devis, « Poser une
    question » (le fil) et « Annuler la demande » avec confirmation (demande en attente ou avec devis).
  - Les badges (`messaging/requestStatus.ts`) suivent les mêmes règles que le site, traduits (`requestStatus.*`).
- Les adresses `/conversations/[id]` et `/demande/[id]` évitent de se mélanger avec les onglets `/messages` et
  `/demandes`.
- Textes : `messages.*`, `quoteCard.*`, `requestStatus.*`, `requests.*`.
- Tests : 245 tests mobiles. `messaging.test.tsx` (connexion demandée, liste et non-lus, fil marqué lu avec le devis,
  envoi avec numéro masqué, conversation fermée, liste vide) et `requests.test.tsx` (3 onglets et badges, détail et
  « Poser une question », annulation confirmée, liste vide), plus `requestStatus.test.ts` et `dates.test.ts`.

## Ce que contient le lot M9

- **La demande de devis en 3 étapes** (maquette C1), à l'adresse `/prestataires/[slug]/demande` (comme sur le site),
  ouverte par « Demander un devis » sur un profil. Écran dans `src/features/quote-request/`.
  - Il faut être connecté : sinon, le panneau « Connecte-toi » (`SignInRequired`), puis retour ici.
  - En haut : Retour, « Demande de devis », « 2 / 3 » et la barre de progression ; une carte rappelle le prestataire.
  - **1 · Formule** : une des formules actives, ou « Je ne sais pas encore ». `?formule=<id>` la présélectionne.
  - **2 · Événement** : type (pastilles), date (le `Calendar`, à partir de demain, jours pris barrés en rouge),
    invités, budget min et max en euros, ville et code postal. En passant à l'étape 3, on vérifie les champs et
    **la date (règle n° 3)** : un jour pris est refusé avec « Ce prestataire n'est pas disponible ce jour-là ».
  - **3 · Message** : qui organise (à titre personnel / entreprise ou association) et le message (20 caractères
    minimum). Les erreurs du serveur s'affichent traduites (codes de `canSendQuoteRequest` dans `apiErrors`).
  - **« Demande envoyée ! »** : 7 jours pour répondre, le récapitulatif (« Mariage · sam. 12 déc. · 120 invités »,
    « Saint-Denis · budget 2 000 € à 3 000 € »), « Ouvrir la conversation » et « Retour à l'accueil ».
  - Sur son propre profil (compte « les deux »), un avertissement et l'envoi bloqué (règle n° 4).
- **Partagé avec le site** : le formulaire (`quoteRequestFormSchema`, `toCreateQuoteRequestInput`) passe de
  `apps/web/src/features/quote-requests/lib/requestForm.ts` à `packages/common/src/utils/quoteRequestForm.ts`.
  Ses messages sont dans `quoteRequestMessages` (schemas/quoteRequest.ts), ce qui permet de les traduire dans l'app.
- Textes : `quote.*`, `eventTypes.*`, `clientTypes.*`, les erreurs du formulaire et les codes d'erreur de la demande.
- **En attendant M10** : « Ouvrir la conversation » ouvre l'onglet Messages (encore « Bientôt »). La conversation est
  bien créée par le serveur.
- Tests : 232 tests mobiles. `quote.test.tsx` couvre la connexion demandée, le parcours complet (avec les erreurs de
  chaque étape et la demande enregistrée), le jour indisponible refusé, l'erreur du serveur traduite, la formule
  présélectionnée et le blocage sur son propre profil. `quoteSummary.test.ts` pour le récapitulatif.

## Ce que contient le lot M8

- **Le profil d'un prestataire** (maquette P5), à l'adresse `/prestataires/[slug]` comme sur le site
  (`app/prestataires/[slug]/index.tsx`, écran dans `src/features/provider-profile/`). On l'ouvre en touchant une carte
  de l'Accueil (« À la une ») ou de la Recherche (`profileHref`).
  - `ProfileGallery` : les photos (couverture puis galerie) défilent de côté, compteur « 1 / 8 photos », bouton Retour.
    Toucher une photo l'ouvre en grand dans une visionneuse plein écran sur fond noir.
  - En-tête : « Vérifié », origines, nom, note, nombre d'avis, ville et rayon de déplacement.
  - Quatre onglets : **Formules** (formules actives avec prix, invités, durée, puis « À propos »), **Avis** (note,
    avis avec date et réponse du prestataire), **Dispos** (le `Calendar` en lecture seule : jours pris barrés, lus
    « indisponible » par VoiceOver ; on change de mois et les dispos se rechargent), **Infos** (zone, langues,
    origines, temps de réponse, statut, politique d'annulation, « Signaler ce profil »).
  - En bas, toujours visible : « À partir de … » et **« Demander un devis »**. Sans compte, le bouton ouvre la
    connexion en retenant le profil (on y revient après). Connecté, il ouvre `/prestataires/[slug]/demande`, un écran
    « Bientôt disponible » en attendant le formulaire du lot M9.
  - **Signalement** : un motif (arnaque, contenu inapproprié, spam, autre), des détails facultatifs, puis l'envoi
    (`useCreateReport`, il arrive dans l'admin du site). Il faut être connecté.
  - Chargement avec le loader Wenzee ; « Profil introuvable » pour une adresse inconnue.
- Textes : nouvelles clés `profile.*`, `calendar.*` et `languages.*` (noms des langues) dans `@afro/common/i18n`.
  Les prix des formules, les invités, la durée et la politique d'annulation sont traduits dans `profileText.ts`
  (mêmes règles que le site, qui garde ses textes français dans `common`).
- Déplacés pour être partagés : `Calendar` → `src/components/`, les dates → `src/lib/dates.ts`.
- **Écarts avec la maquette** : pas de cœur (favoris C7, après le MVP) ni de bouton Partager (il faudra l'adresse
  publique du site pour partager un lien).
- Tests : 223 tests mobiles. `profile.test.tsx` couvre le chargement et les formules, la visionneuse, les avis, les
  dispos, les infos, le bouton devis sans compte puis connecté, le signalement, le profil introuvable et l'ouverture
  depuis une carte de la Recherche. `profileText.test.ts` et `dates.test.ts` pour les petites fonctions.

## Ce que contient le lot M7

- **L'onglet Recherche façon Airbnb** (maquette section 8, validée par Mouss le 24/11), dans `src/features/search/` :
  - `SearchPill` : la pilule du haut qui résume la recherche (« Nourriture · Paris », « sam. 14 déc. · 80 invités »),
    la flèche qui efface tout, et le bouton Filtres avec le nombre de filtres actifs.
  - `CategoryBar` : la rangée de catégories à icônes, soulignée sur la catégorie choisie.
  - `SearchResultCard` : grandes cartes photo (pastille « Vérifié », note, catégorie et ville, prix « dès … »).
  - `SearchWizard` : la recherche en plein écran, en 4 étapes repliables (Quoi ? → Où ? → Quand ? → Combien
    d'invités ?). Chaque choix ferme son étape et ouvre la suivante (`LayoutAnimation`). Rien n'est appliqué avant
    « Rechercher ». `Calendar` : un mois, jours passés barrés.
  - `FiltersSheet` : les filtres en plein écran (tri, budget avec histogramme et curseur `BudgetSlider`, note
    minimale, origines, profils vérifiés), avec « Voir N prestataires » compté en direct.
  - Chargement : le loader Wenzee ; la page suivante se charge en arrivant en bas (`useInfiniteProviderSearch`,
    nouveau dans `common`). « Aucun résultat » avec « Retirer les filtres ».
- **Les filtres vivent dans l'adresse de l'écran** (`/recherche?categorie=nourriture&ville=Paris&date=…`), avec les
  mêmes noms que sur le site : `filtersFromParams` / `paramsFromFilters` / `countActiveFilters` sont passés du site
  à `packages/common/src/utils/searchParams.ts` (et leurs tests avec). `useSearchFilters` (mobile) les lit avec
  `useLocalSearchParams` et les écrit avec `router.setParams`. L'Accueil ouvre donc une recherche toute prête.
- **Écarts avec la maquette**, faute de données ou de fonctionnalité pour l'instant :
  - une seule photo par carte, sans points de défilement, car la recherche ne renvoie que la photo de couverture ;
  - pas de cœur, car les favoris (C7) sont prévus après le MVP ;
  - pas de « Autour de moi » ni de « Recherche récente » ;
  - un seul curseur de budget (maximum), car le serveur ne filtre pas sur un minimum.
- **Correctif après le test de Mouss (24/11)** : la Recherche et les Filtres plein écran passaient sous l'heure et
  l'encoche du téléphone. Une `<Modal>` s'ouvre dans une fenêtre native à part, hors du `SafeAreaProvider` de l'app :
  `src/components/FullScreenModal.tsx` lui donne le sien (démarré avec les marges de l'app) et réserve aussi la barre
  du bas sur Android. À réutiliser pour tout écran plein écran.
- Les villes proposées à l'étape « Où ? » sont celles des prestataires (les plus fournies d'abord) ; le vrai serveur
  aura sa propre liste (lot 10).
- Tests : 203 tests mobiles. `search.test.tsx` couvre :
  - chargement puis cartes ;
  - catégorie dans l'adresse ;
  - parcours complet Quoi → Où → Quand → Invités → Rechercher ;
  - « Tout effacer » et croix ;
  - filtres avec compte en direct ;
  - « Aucun résultat » ;
  - flèche qui efface ;
  - page suivante ;
  - dates FR et EN.

  Recherche en anglais dans `english.test.tsx`.

## Ce que contient le lot M6d

- **Le loader Wenzee** (`src/components/brand/WenzeeLoader.tsx`), d'après la maquette section 9 validée par Mouss
  le 24/11 : le logo du splash qui se dessine en boucle (1,8 s). La boucle se trace, le lien orange s'y noue, le
  losange apparaît, puis tout s'efface et recommence. Boucle rouille en thème clair, ivoire en thème sombre ou avec
  `onDark` (sur une photo, le menu brun). « Réduire les animations » : logo entier qui respire doucement.
- Utilisation : `<WenzeeLoader size={110} message="…" />` (110 pleine page, 64 une section, 36 une liste). Il se
  présente à VoiceOver comme une barre de progression, nommée par `label`, sinon `message`, sinon « Chargement ».
- Il remplace les roues grises : `QueryState` (Accueil, et tous les futurs écrans qui chargent) et les comptes de
  démo. Le bouton « en cours » garde sa petite roue (le logo serait illisible dans un bouton). Visible aussi dans
  l'écran de développement « Composants ».
- Les tracés du logo sont partagés avec le splash : `src/components/brand/logoPaths.ts` (ex-`splashPaths.ts`).
  Les étapes du dessin sont une fonction pure, `loaderFrame(t)`, testée sans animation.
- **Correctif des tests** : `expo-router/testing-library` remplaçait Reanimated par un objet vide dans les tests qui
  l'importent. Notre faux est maintenant branché dans `jest.config.js` (`moduleNameMapper`), pour les deux noms
  (`react-native-reanimated` et `react-native-reanimated/mock`) : tous les tests ont le même faux.
- Tests : 193 tests mobiles (dont 7 pour le loader : nom pour VoiceOver en français et en anglais, message, couleurs
  clair / sombre / `onDark`, étapes de la boucle, animations réduites, un masque SVG par loader).

## Ce que contient le lot M6b

- **L'app parle anglais** quand le téléphone est réglé en anglais (`expo-localization`) ; sinon, en français. Le
  choix de la langue dans Compte arrive au lot M12.
- **Outil** : `i18next` + `react-i18next`. Dans un écran : `const { t } = useTranslation();` puis
  `t('home.searchTitle')`. Les clés sont **typées** (`src/types/i18next.d.ts`) : une faute de frappe dans une clé
  casse `tsc`.
- **Textes dans `common`** (`packages/common/src/i18n/`, import `@afro/common/i18n`) : `fr.ts` (la référence), `en.ts`
  (typé `Translations` : TypeScript refuse une clé oubliée), rangés par écran (`tabs`, `home`, `auth`, `errors`…). Le
  site pourra les reprendre tels quels.
- **Erreurs** : les schémas Zod gardent leurs messages en français (le site les affiche). L'app retrouve la clé du
  message (`errorKeyOf` : « Adresse email invalide » → `errors.emailInvalid`) et la traduit (`useErrorText` →
  `fieldError`). Les erreurs du serveur sont traduites par leur `code` (`apiErrors.email_taken`), avec le message du
  serveur en secours.
- **Prix et notes** : `formatPrice(montant, locale)` (« dès 25 € » / « from €25 ») ; `formatRating` suit la langue
  (« 4,8 » / « 4.8 »). Les catégories sont traduites par leur `slug` (`useCategoryName`) ; les textes écrits par les
  utilisateurs (noms, descriptions) ne le sont pas.
- Tout ce qui était déjà affiché est repris : splash, onglets, Accueil, Recherche, « Bientôt disponible », garde
  « Connecte-toi », tous les écrans de connexion et d'inscription, Compte. Seul l'écran de développement
  « Composants » reste en français.
- Tests : 186 tests mobiles. `i18n.test.ts` (common) : mêmes clés et mêmes `{{variables}}` dans les deux langues,
  chaque message d'erreur des schémas a sa clé, choix de la langue, prix. `english.test.tsx` (mobile) : Accueil en
  anglais (catégories, prix), garde « Sign in », erreurs du formulaire d'inscription et « email déjà pris » en anglais.
  Les autres tests restent en français (`jest.setup.ts` fixe le français avant chaque test).

## Ce que contient le lot M6c

- **Thème sombre**, d'après la maquette section 7 validée par Mouss le 24/11 (« c'est parfait, intègre »).
- **Une seule liste de couleurs, deux thèmes** : `packages/config/tailwind/palette.cjs` construit le thème clair
  (les couleurs du site, `tokens.json` → `color`) et le thème sombre (`tokens.json` → `colorDark`), avec les mêmes
  noms (`primary`, `muted-foreground`…).
- Dans le preset NativeWind, chaque couleur lit une **variable CSS** (`bg-primary` → `rgb(var(--color-primary))`).
  `ThemeRoot` (`src/theme/`, posé dans `AppProviders`) donne aux variables les valeurs du thème actif avec `vars()` de
  NativeWind : tous les écrans changent de couleur sans être réécrits. `global.css` garde les valeurs claires par
  défaut.
- Pour ce qui ne passe pas par `className` (icônes lucide, roues de chargement, fond des écrans) :
  `useThemeColors()` renvoie les couleurs du thème actif. Plus aucune couleur écrite en dur dans les écrans (sauf le
  splash, qui garde son fond terre, et la photo de la bannière).
- Le thème suit le **réglage du téléphone** (`useColorSchemeName`). Le choix « Clair / Sombre / Automatique » est
  prêt dans `themeStore` et aura son écran dans Compte (lot M12).
- Barre d'onglets : verre fumé en sombre (flou `tint="dark"`, onglet actif soleil). Le fondu du splash va vers le
  fond du thème actif.
- Tests : 182 tests mobiles. `preset.test.ts` : thème clair identique au site, chaque couleur lit sa variable,
  thème sombre complet, contrastes AA des textes en sombre. `theme.test.tsx` : suit le téléphone, clair par défaut,
  le choix passe avant le téléphone, couleurs sombres posées autour de l'app.

## Ce que contient le lot M6

- **Accueil de la maquette** (`src/features/home/HomeScreen.tsx`) : bannière photo assombrie
  (`assets/images/banniere-accueil.webp`, la même que la maquette) avec le logo clair et « Des talents qui font vivre
  nos cultures », recherche en pilule à cheval sur la bannière, les 5 catégories principales avec leurs icônes
  (`categoryIcons.ts`, SVG de la maquette), « À la une » en défilement horizontal.
- Toucher la recherche ou « Tout voir » ouvre l'onglet Recherche ; toucher une catégorie l'ouvre filtrée
  (`/recherche?categorie=beaute`, adresse fabriquée par `searchHref`). En attendant le lot M7, la Recherche affiche
  juste le filtre reçu (« Catégorie : Beauté »).
- Nouveaux composants réutilisables : `ProviderCard` (carte prestataire, servira aux résultats de recherche) et
  `QueryState` (chargement → erreur avec « Réessayer » → contenu).
- L'ancien accueil provisoire et ses données de démo sont supprimés. Le lien vers l'écran de travail `/catalogue`
  reste en bas de l'Accueil, seulement en développement (`__DEV__`).
- Pas encore branché : la cloche des notifications et le cœur des favoris de la maquette (pas de fonctionnalité
  derrière pour l'instant), et le toucher d'une carte (profil prestataire au lot M8).
- Tests : 112 tests mobiles. `HomeScreen.test.tsx` : bannière, chargement, catégories principales (sans les
  sous-catégories), cartes « À la une » et prix, erreur puis « Réessayer », catégorie → Recherche filtrée, pilule →
  Recherche.

## Ce que contient le lot M5

- **Côté `common`** (servira aussi au site et au vrai back-end) : schémas Zod `schemas/auth.ts` (email nettoyé,
  règles du mot de passe `passwordRules` affichées et cochées en direct, `passwordStrength` pour la jauge, code à
  6 chiffres), 6 méthodes de l'`ApiClient` (`signUp`, `verifyOtp`, `resendOtp`, `signIn`, `forgotPassword`,
  `resetPassword`) et leurs hooks (`useSignUp`…), routes **simulées** `POST /api/auth/…` dans
  `mocks/handlers/auth.ts`. Code de démo **toujours `123456`** (`DEMO_OTP_CODE`), aucun email envoyé.
- La base de démo a deux tables de plus : `credentials` (email + mot de passe, en clair car c'est une démo) et
  `pendingSignUps` (inscriptions en attente du code). Les comptes de démo ont le mot de passe **`Wenzee2026`**
  (`DEMO_PASSWORD`). Une sauvegarde d'avant M5 est complétée toute seule au démarrage.
- **Écrans** (`src/features/auth/`, adresses dans `app/(auth)/`) : Bienvenue (`/bienvenue`), Inscription
  (`/inscription`, jauge de force + règles en direct + case des conditions), Code (`/verification`, 6 cases sur un
  seul champ invisible, vérifié dès le 6e chiffre, renvoi après 30 s, « Modifier l'email »), Connexion
  (`/connexion`, œil pour afficher le mot de passe), Mot de passe oublié, Nouveau mot de passe (règles + confirmation),
  Compte vérifié (« C'est bon ! »), Comptes de démo (`/comptes-demo`, P8). Google et Apple : « Bientôt disponible ».
- Formulaires avec **React Hook Form + zodResolver**, comme sur le site (`FormInput` relie un champ au formulaire).
  Les erreurs du serveur s'affichent sous le bon champ (email déjà pris) ou en haut du formulaire (mauvais mot de
  passe).
- **Gardes** : Demandes, Messages et Compte montrent un panneau « Connecte-toi » (`SignInRequired`) quand personne
  n'est connecté. Le bouton retient l'onglet (`authFlowStore`, adresse interne seulement) et, à la fin du parcours,
  `useFinishAuth` ferme les écrans de connexion et y revient. Compte connecté : nom, email et « Se déconnecter »
  (le reste au lot M12).
- **Barre d'onglets : icônes seules** (demande de Mouss du 24/11, ajoutée à cette PR) : plus de texte sous les
  icônes, les noms restent lus par VoiceOver / TalkBack. Maquette section 6 mise à jour.
- Tests : 336 tests `common` (schémas, handlers, sauvegarde ancienne), 112 tests mobiles dont `auth.test.tsx` :
  parcours complet Demandes → inscription → mauvais code → bon code → compte vérifié → retour aux Demandes, erreurs
  sous les champs, email déjà pris, renvoi du code, mauvais mot de passe, Google/Apple, comptes de démo, mot de passe
  oublié jusqu'à la connexion avec le nouveau, déconnexion.

## Ce que contient le lot M4 bis

- **Barre d'onglets en verre** (`src/features/navigation/GlassTabBar.tsx`, branchée par `tabBar` dans
  `ClientTabsLayout`) : pilule flottante translucide (flou `expo-blur` + voile clair + reflet), onglet actif en
  pastille claire, pastille de non-lus. Maquette section 6, **validée par Mouss le 24/11/2026**.
- **Rétractable** : on fait défiler vers le bas → elle se rétracte en un rond (onglet actif + pastille) ; on remonte,
  on touche le rond ou on change d'onglet → elle revient. État partagé dans un store Zustand (`tabBarStore.ts`) ;
  chaque écran qui défile branche `useCollapseOnScroll()` sur son `onScroll` (règle testable : `scrollDecision`).
  « Réduire les animations » : changement d'état sans mouvement (`src/lib/useReduceMotion.ts`).
- Fait avec `Animated` de React Native (pas Reanimated) : voir le piège dans `commandes.md`.
- Flou réel sur iPhone ; sur Android, voile translucide sans flou (le flou Android d'`expo-blur` demande d'envelopper
  tout l'écran, on verra au besoin).
- **Accueil provisoire** : il affiche maintenant les données de démo (catégories, prestataires à la une, ancien
  écran `/donnees` supprimé) pour avoir de quoi défiler. Les écrans laissent `TAB_BAR_SPACE` en bas.
- Accessibilité : onglets en rôle `tab` avec état « sélectionné », rond annoncé « Afficher les onglets, Accueil
  actif », onglets masqués aux lecteurs d'écran quand la barre est rétractée.
- Tests : 97 tests mobiles (`ClientTabsLayout.test.tsx` : rétraction au défilement, retour en remontant ou au
  toucher ; `useCollapseOnScroll.test.ts`).

## Ce que contient le lot M4

- **Onglets du mode client** (`app/(tabs)/`, `src/features/navigation/ClientTabsLayout.tsx`) : Accueil (l'écran de
  bienvenue provisoire, l'accueil complet arrive en M6), Recherche (M7), Demandes (M10), Messages (M10), Compte (M12).
  Les onglets vides affichent « Bientôt disponible » et leur lot (`ComingSoonScreen`). Icônes lucide.
- **Pastille de non-lus** sur Messages (`useClientUnreadCount`, devenu `useUnreadMessages` en M14a) : même requête et même cache que `useUnreadCount` de
  `common`, mais seulement si quelqu'un est connecté. VoiceOver lit « Messages, 2 non lus ».
- **Splash** : écran natif statique (`expo-splash-screen`, fond terre + symbole, réglé dans `app.json`) tant que
  polices et données chargent (`useAppReady`), puis le **splash animé** de la maquette (`AnimatedSplash`, 3,2 s) par-
  dessus l'app déjà dessinée (`SplashGate`). Fait avec **Reanimated** directement (pas Moti : Moti n'est pas garanti
  avec Reanimated 4, et une seule horloge `t` suffit pour rejouer les étapes des @keyframes de la maquette).
  « Réduire les animations » : logo complet sans mouvement, 0,9 s.
- **Icône de l'app** : `assets/images/icon.png` (1024 px, carré plein, iOS arrondit lui-même),
  `adaptive-icon.png` (Android, symbole seul dans la zone sûre) et `splash-icon.png`, exportés de
  `/mnt/project-files/marque-wenzee/wenzee-app-icon.svg`. Visibles seulement dans un vrai build (lot M16) :
  Expo Go garde sa propre icône et son propre écran de démarrage.
- **Demande de Mouss du 24/11** : barre d'onglets flottante en **verre** (façon iPhone) qui se **rétracte en un rond**
  au défilement → faite au lot M4 bis.
- Tests : 90 tests mobiles. Nouveaux : `ClientTabsLayout.test.tsx` (passer d'un onglet à l'autre, pastille),
  `SplashGate.test.tsx` (natif gardé pendant le chargement, splash animé puis retiré, version courte si animations
  réduites). Outils de test partagés : `src/test/demoApi.tsx`, faux Reanimated `src/test/reanimatedMock.tsx`.

## Ce que contient le lot M3

- **Les mocks tournent dans l'app, sans serveur ni réseau** : le client API est le même que sur le site
  (`createHttpApiClient`), seul son `fetch` change. `src/lib/api/mockFetch.ts` construit une `Request` et la donne
  aux handlers MSW de `common` avec `getResponse` (pas de Service Worker sur téléphone). Route inconnue : 404 au
  format de l'API. Le jour du back-end, on retire ce `fetch` et c'est tout.
- **Base de démo sauvegardée** : `prepareDemoData()` (`src/lib/demoData.ts`), lancée au démarrage pendant le
  chargement des polices, recharge la base depuis AsyncStorage. AsyncStorage est asynchrone alors que la base de
  `common` attend un stockage synchrone (le localStorage) : `src/lib/storage/preloadedStorage.ts` lit la clé une fois
  au démarrage, puis répond depuis une copie en mémoire et écrit dans AsyncStorage à chaque modification.
- **Session** : store Zustand gardé dans AsyncStorage (`src/stores/session.ts`, rechargé au démarrage). Les écrans
  de connexion sont arrivés au lot M5.
- **TanStack Query** : `src/providers/AppProviders.tsx` (QueryClient + ApiClient), autour de toute l'app dans
  `app/_layout.tsx`. Les écrans utilisent les hooks de `common` (`useCategories`, `useFeaturedProviders`…).
- **Photos** : composant `Photo` (`expo-image`, cache mémoire + disque, fondu) pour les photos `picsum.photos`.
- **Compléments pour Hermes** (`src/lib/polyfills/`) : `URL` complète (`react-native-url-polyfill`),
  `crypto.randomUUID` (`expo-crypto`) et des versions minimales d'`EventTarget`, `Event`, `MessageEvent`,
  `CloseEvent`, `BroadcastChannel`. MSW y fait référence dès son chargement (partie WebSocket) : sans elles, l'app
  planterait au démarrage. Vérifié en chargeant MSW dans Node privé de ces API.
- **Écran de travail `/donnees`** (bouton « Voir les données de démo ») : catégories et prestataires à la une,
  avec les états chargement / erreur (« Réessayer ») / résultat. Remplacé par l'accueil au lot M6.
- `BackHeader` (bouton Retour + titre) partagé par les écrans de travail.
- Tests : 84 tests mobiles. Nouveaux : `mockFetch.test.ts` (catégories, jeton, erreurs, POST, 404),
  `preloadedStorage.test.ts`, `demoData.test.ts` (rechargement et sauvegarde de la base et de la session),
  `session.test.ts`, `webEvents.test.ts`, `DemoDataScreen.test.tsx` (chargement → résultat, erreur → réessayer).
- Limite : la persistance ne se « voit » pas encore à l'écran (rien ne modifie la base avant M9) ; elle est
  couverte par les tests.

## Ce que contient le lot M2

- **NativeWind 4** (Tailwind 3 pour React Native) : `tailwind.config.js`, `global.css`, Babel et Metro branchés.
  On écrit `className="bg-primary rounded-xl"` comme sur le site.
- **Preset partagé** `packages/config/tailwind/preset.cjs`, construit depuis `tokens.json` : mêmes noms de couleurs
  que le site (`bg-cta`, `text-muted-foreground`, `bg-success-muted`…), rayons, tailles de texte, polices.
  Le test `src/theme/preset.test.ts` compare chaque couleur à `theme.css` du site : impossible de les désynchroniser.
- **Polices** Inter et Playfair Display (`@expo-google-fonts`), chargées dans `app/_layout.tsx`. Sur téléphone, chaque
  graisse est une police : `font-sans`, `font-sans-medium`, `font-sans-semibold`, `font-sans-bold`, `font-display`.
- **Composants** (`src/components/ui/`, variantes avec `cva` comme shadcn) : `Text`, `Heading` + `Accent`, `Button`
  (cta, primary, secondary, outline, ghost, destructive ; `loading`, `disabled`), `Input` (libellé, aide, erreur),
  `Card`, `Badge`, `Chip`, `Avatar`, `Rating`, `EmptyState`. **Logo Wenzee** (`src/components/brand/Logo.tsx`,
  3 variantes, SVG recopiés de `/mnt/project-files/marque-wenzee/` dans `svgs.ts`). Icônes : `lucide-react-native`.
- **Écran Catalogue** (`/catalogue`, bouton « Voir les composants » de l'écran de bienvenue) : tous les composants
  pour relire le design sur un vrai téléphone. L'écran de bienvenue utilise maintenant le thème et le logo.
- Accessibilité : rôles et libellés pour VoiceOver/TalkBack (bouton, titre, image, état choisi/désactivé/occupé),
  erreurs de champ annoncées, cibles tactiles de 44 px minimum.
- Tests : 61 tests mobiles (`cn.test.ts`, `preset.test.ts`, `ui.test.tsx`, `CatalogueScreen.test.tsx`,
  `WelcomeScreen.test.tsx`). Limite : Jest ne calcule pas les styles NativeWind, on teste donc les classes des
  variantes et le comportement ; le rendu se vérifie à l'œil dans le Catalogue.

## Ce que contient le lot M1

- `apps/mobile` (`@afro/mobile`) : Expo SDK 58, Expo Router (`app/_layout.tsx`, `app/index.tsx`), TypeScript strict
  (config `react.json` partagée), ESLint partagé, nom « Wenzee » et identifiant `app.wenzee.mobile` dans `app.json`.
- Écran de bienvenue provisoire (`src/features/welcome/WelcomeScreen.tsx`) : il affiche un prix formaté par
  `@afro/common` pour prouver que le code partagé est bien branché. Couleurs provisoires dans `src/theme.ts`
  (remplacées par NativeWind au lot M2).
- **Un seul React** dans le dépôt : Expo 58 exige React 19.3.0 exactement. `pnpm-workspace.yaml` force
  `react` et `react-dom` en 19.3.0 (`overrides`) : le site passe de 19.3.1 à 19.3.0 (correctif mineur, tous les
  tests restent verts). En plus, `metro.config.js` résout toujours `react`, `react-native` et
  `@tanstack/react-query` depuis `apps/mobile`. Vérifié sur le bundle iOS : une seule copie de chacun.
- Tests : jest-expo + Testing Library React Native (`jest.config.js`, `jest.setup.ts`) ;
  `WelcomeScreen.test.tsx` (titre, prix formaté par `common`, route « / » avec `renderRouter`).
- La CI lance déjà `lint`, `typecheck` et `test` de tous les paquets : le mobile y est inclus sans changement.

## Changement de marque : Wenzee (23/11/2026)

Mouss a choisi le nom **Wenzee** (fin du nom provisoire « Teranga ») et le logo **piste 3 « Le lien »** : deux rubans
imbriqués qui forment un W, un losange au-dessus. Les SVG sont dans `/mnt/project-files/marque-wenzee/`. Les couleurs
du thème ne changent pas. Mouss veut le changement **étape par étape**, une petite PR à la fois :

| Étape | Contenu                                                                             | État   |
| ----- | ----------------------------------------------------------------------------------- | ------ |
| 1     | Le nom : textes, titres des pages, SEO, emails provisoires (`wenzee.example`), docs | ✅ #12 |
| 2     | Le logo : en-tête, pied de page, favicon ; suppression de `teranga-icon.svg`        | ✅ #13 |

Le préfixe des paquets `@afro/…` ne bouge pas pour l'instant (voir `questions-ouvertes.md`).

Étape 2 : composant `Logo` (`apps/web/src/components/Logo.tsx`, image `public/wenzee-logo.svg`) dans l'en-tête
(lien « Wenzee, accueil ») et le pied de page public ; favicon `public/wenzee-icon.svg`. Tests : `Brand.test.tsx`
et une vérification du logo dans `e2e/discover.spec.ts`.

## Jalon A atteint (fin du lot 5)

La boucle complète est cliquable : recherche → profil → demande → messagerie → devis → acceptation → réservation →
agenda. Mouss a demandé de continuer (« passe à la suite ») : on enchaîne les lots suivants, une PR par lot.

## Jalon B atteint (fin du lot 9)

Tous les écrans du MVP existent (plus aucune page « Bientôt disponible »), testés, avec une préview Vercel par PR.
Les 8 parcours Playwright de l'étape 3 passent sur ordinateur et sur mobile, plus la page compte et l'audit
d'accessibilité : 50 tests Playwright verts. Prochaine étape : **l'application mobile** (décision de Mouss le 22/11/2026, avant le back-end) ; le lot 10
(Supabase) est reporté à après.

## Ce que contient le lot 9

- Handlers (`mocks/handlers/auth.ts`) : `PATCH /api/me` (nom, téléphone, préférences ; un téléphone vide le retire)
  et `DELETE /api/me` (anonymisation RGPD, voir `regles-metier.md`). Hooks `useUpdateMe`, `useDeleteMe`.
- Web `features/account/` : **C8 « Mon compte »** (`/espace/compte`) : informations, tableau des notifications
  (sujet × canal), suppression du compte confirmée en tapant « SUPPRIMER ». Après la suppression, on passe par
  `/deconnexion` (qui transmet un message à l'accueil : « Ton compte a bien été supprimé »). Lien « Mon compte »
  ajouté au menu du compte.
- Web `features/static/` : **P7** `/comment-ca-marche`, `/faq` (accordéon `<details>`), `/cgu`, `/mentions-legales`,
  `/confidentialite`, gabarit `StaticPage`. Les textes juridiques sont **provisoires** et l'affichent
  (voir `questions-ouvertes.md` n° 6). Liens dans le pied de page public.
- `soon()` et `PlaceholderPage` supprimés : toutes les routes du MVP pointent vers une vraie page.
- **SEO** (`src/lib/seo.ts`, fonctions pures testées) :
  - `sitemap.xml` et `robots.txt` générés au build par un petit plugin Vite (`vite.config.ts`). Le plan du site vient
    du seed (pages fixes, catégories, profils publiés) ; il viendra de Supabase au lot 10.
  - Adresse du site : `SITE_URL`, sinon le domaine de production Vercel. Seule la production
    (`VERCEL_ENV=production`) est indexable : une préview répond `Disallow: /`.
  - Données structurées JSON-LD (`LocalBusiness` : ville, prix « à partir de », note si avis) sur chaque profil.
- **Accessibilité** : audit axe-core (`e2e/a11y.spec.ts`, WCAG 2.1 AA, zéro violation « serious »/« critical ») sur
  l'accueil, la recherche, un profil, la connexion, la FAQ, « Devenir prestataire » et l'espace client. Corrigé :
  les blocs « Chargement » ont `role="status"` (un `aria-label` sur une `div` sans rôle est interdit), et les jours
  passés des calendriers ont un contraste suffisant.
- Tests : `me.test.ts` (handlers), `accountForm.test.ts`, `AccountPage.test.tsx`, `StaticPages.test.tsx`,
  `seo.test.ts` ; Playwright `account.spec.ts` (compte, pied de page, JSON-LD) et `a11y.spec.ts`.

## Ce que contient le lot 8

- Handlers (`mocks/handlers/admin.ts`, réservés au rôle `admin`, 401/403 sinon) :
  `GET /api/admin/overview`, `GET /api/admin/providers/to-review`, `GET /api/admin/providers/:id` (fiche + propriétaire
  - historique), `POST /api/admin/providers/:id/moderate` (valider / corrections / refus avec motif),
    `GET /api/admin/reports?status=` (avec un aperçu de la cible), `POST /api/admin/reports/:id/resolve`
    (classer, masquer le contenu, suspendre l'auteur), `GET /api/admin/users?q=&page=` (recherche sans accents),
    `POST /api/admin/users/:id/status` (suspendre, bannir, réactiver, motif obligatoire).
- **Journal** : chaque décision écrit une `ModerationAction` (qui, quoi, motif).
- Effets : masquer un avis le passe en `hidden` et recalcule la note (règle n° 8) ; masquer un message remplace son
  texte ; masquer une photo la retire ; suspendre un compte bloque la connexion et sort son profil de la recherche
  (`published → suspended`), réactiver le remet en ligne. Un admin ne peut pas être suspendu.
- Vues : `adminOverviewSchema`, `adminProviderDetailsSchema`, `adminReportSchema` ; libellés `USER_ROLE_LABELS`,
  `USER_STATUS_LABELS`, `REPORT_STATUS_LABELS`, `MODERATION_ACTION_LABELS`. Hooks : `queries/useAdmin.ts`.
- Web (`features/admin/`) : A1 `/admin` (4 chiffres), A2 `/admin/prestataires` et la fiche `/admin/prestataires/:id`,
  A3 `/admin/signalements` (filtre par statut), A4 `/admin/utilisateurs` (recherche, pagination, suspension).
  Fenêtre à motif réutilisable : `ReasonDialog`. Tableaux simples (`AdminTable`), pas d'effort de design (prévu).
- Playwright : `e2e/admin.spec.ts` (parcours 6 : l'admin valide un profil, qui apparaît dans la recherche).

## Ce que contient le lot 7

- Handlers (`mocks/handlers/myProvider.ts`, qui reprend aussi `GET/PATCH /api/me/provider` du lot 5) :
  `POST /api/me/provider` (crée un brouillon et ajoute le rôle `provider`, règle n° 1), `PATCH /api/me/provider`
  (l'adresse `slug` suit le nom tant que le profil est un brouillon), `POST /api/me/provider/submit` (règle n° 2, 422 si
  incomplet), `POST /api/me/provider/pause`, formules (`POST/PUT/DELETE /api/me/provider/offerings`, le « à partir de »
  est recalculé avec `computePriceFrom`), galerie (`POST/DELETE /api/me/provider/media`, la 1re photo devient la couverture).
- `utils/slugify.ts` (`slugify`, `uniqueSlug`) ; libellés `PROVIDER_STATUS_LABELS`, `PRICING_TYPE_LABELS`, `LANGUAGE_LABELS` exporté.
- Hooks (`queries/useMyProvider.ts`, qui reprend `useMyProviderProfile` et `useUpdateMyProviderProfile`) :
  `useStartProviderOnboarding`, `useSubmitMyProviderProfile`, `useSetMyProviderProfilePaused`, `useSaveOffering`,
  `useDeleteOffering`, `useAddMedia`, `useDeleteMedia`.
- Web (`features/provider-onboarding/`) :
  - P6 `/devenir-prestataire` : argumentaire (« gratuit au lancement »), bouton qui crée le profil, met la session à jour
    (`setUser` du store) puis ouvre l'onboarding. Un visiteur passe d'abord par la connexion.
  - S1 `/pro/onboarding` : 7 étapes + récapitulatif, barre de progression, transition animée (Motion) entre étapes.
    Chaque « Continuer » enregistre l'étape et `onboardingStep` : on reprend là où on s'était arrêté.
    Le récapitulatif affiche la checklist de la règle n° 2 et envoie en validation.
  - S7 `/pro/profil` : les mêmes sections en onglets (`ProfileSections.tsx`, partagées avec S1), aperçu de la carte
    de recherche, pause / réactivation, lien vers la page publique.
  - Tableau de bord : bandeau tant que le profil n'est pas en ligne (brouillon, en validation, corrections, pause).
  - Schémas de formulaire séparés : `profileForms.ts` (dans `packages/common/src/utils/` depuis M15c) ; euros ↔ centimes partagés
    dans `apps/web/src/lib/money.ts` (dans `packages/common/src/utils/money.ts` depuis M14b).
  - Photos : fichier réduit à 1200 px et gardé en « data URL » dans la base mockée, ou photo d'exemple en un clic.
- Playwright : `e2e/onboarding.spec.ts` (parcours 5 : une cliente devient prestataire et envoie son profil).

## Ce que contient le lot 6

- Handlers (`mocks/handlers/reviews.ts`) : `POST /api/reviews` (règle n° 6 via `canReviewBooking`, puis note recalculée
  par `computeProviderRating`, règle n° 8), `POST /api/reviews/:id/reply` (une seule réponse, par le prestataire concerné),
  `GET /api/me/provider/reviews` (S8, avis masqués compris). Le signalement passe par `POST /api/reports` (lot 4).
- `BookingSummary` porte maintenant `review` (l'avis éventuel) : la carte de réservation sait si le bouton s'affiche.
- API : `listMyReviews()`. Hooks (`queries/useReviews.ts`) : `useCreateReview`, `useMyReviews`, `useReplyToReview`.
- Web (`features/reviews/`) :
  - C6 `/espace/avis/:bookingId` : note générale obligatoire, 3 sous-notes facultatives (« les trois ou aucune »),
    commentaire. Étoiles = boutons radio masqués (`StarRatingInput`, clavier et lecteurs d'écran inclus).
    Schéma de formulaire séparé : `packages/common/src/utils/reviewForm.ts` (déplacé en M12a). Après l'envoi, retour sur le profil avec
    « Merci ! Ton avis est publié. » et la nouvelle moyenne.
  - Bouton « Laisser un avis » sur la carte de réservation, seulement si `canReviewBooking` l'autorise ;
    sinon la note laissée s'affiche.
  - S8 `/pro/avis` : moyenne, avis sans réponse, sous-notes, réponse publique unique (`ReplyForm`), signalement
    (`ReportDialog`, motifs « faux avis », « contenu inapproprié », « autre »), badge « Masqué par la modération ».
- Playwright : `e2e/review.spec.ts` (parcours 4 : la cliente laisse un avis, la moyenne et le nombre d'avis changent).

## Ce que contient le lot 5

- Règle n° 5 : `canAcceptQuote` + `acceptQuote` (`packages/common/src/rules/acceptQuote.ts`, testées).
- Handlers : `POST /api/quotes`, `POST /api/quotes/:id/accept`, `POST /api/quotes/:id/decline`, `GET /api/bookings?side=`,
  `POST /api/bookings/:id/cancel`, `GET /api/me/provider/dashboard`, `GET/POST /api/me/provider/unavailabilities`,
  `DELETE /api/me/provider/unavailabilities/:id`, `GET/PATCH /api/me/provider` (le PATCH sert au réglage
  « max par jour » ; l'onboarding du lot 7 s'appuiera dessus). `mocks/bookings.ts` : `completePastBookings`, `toBookingSummary`.
- Hooks (`queries/useBookings.ts`) : `useCreateQuote`, `useAcceptQuote`, `useDeclineQuote`, `useBookings`,
  `useCancelBooking`, `useProviderDashboard`, `useMyUnavailabilities`, `useBlockDate`, `useUnblockDate`,
  `useMyProviderProfile`, `useUpdateMyProviderProfile`.
- Web :
  - S4 `/pro/demandes/:id/devis` : lignes dynamiques (`useFieldArray`), total et acompte en direct, montants saisis en
    euros « à la française » (`features/quotes/lib/quoteForm.ts`, dans `packages/common/src/utils/quoteForm.ts` depuis M14b), reprise de la version précédente pour négocier.
  - C3 : devis détaillés (`QuoteCard`), « Accepter » (adresse + conditions d'annulation) / « Refuser » ;
    bloc réservation (`BookingPanel`) avec adresse révélée et annulation (`CancelBookingDialog`, remboursement prévu affiché).
  - C5 `/espace/reservations` ; S2 `/pro` (3 chiffres, demandes récentes, prochaines dates) ;
    S6 `/pro/agenda` (mois, réservé / bloqué / libre, clic pour bloquer/débloquer, réglage « max par jour »).
  - Grille de calendrier partagée : `apps/web/src/lib/calendar.ts`.
  - Maquette v2 : boutons en pilule, variante `cta` (soleil orangé) pour l'action principale d'un écran
    (Rechercher, Demander un devis, Envoyer, Accepter) ; menu pro brun (`SpaceNav tone="dark"`).
  - Correctif mobile : les textes `sr-only` des pastilles débordaient (page plus large que l'écran) → pastilles en `relative`.
    En-tête : texte court « Mode client / Mode pro » sur téléphone.
- Playwright : `e2e/booking.spec.ts` (parcours 2 et 3).

## Reste à faire côté maquette v2

- Accueil façon référence de Mouss : photo pleine largeur sous l'en-tête, grand titre avec mot accent (`text-title-accent`),
  recherche en pilule, bordure à motif de losanges. Logo piste 1 à intégrer quand le fichier final sera prêt.

## Ce que contient le lot 4

- Handlers MSW (`packages/common/src/mocks/handlers/quoteRequests.ts` et `messaging.ts`) :
  `POST/GET /api/quote-requests`, `GET /api/quote-requests/:id`, `POST …/:id/decline` (prestataire, avec motif),
  `POST …/:id/cancel` (client), `GET /api/conversations?side=`, `GET/POST /api/conversations/:id/messages`,
  `POST /api/conversations/:id/read`, `POST /api/reports`. Une demande ou conversation qui n'est pas à toi renvoie 404.
- Effets de bord regroupés dans `mocks/conversations.ts` : `postMessage` (masquage règle n° 7 + compteurs de non-lus),
  `expireStaleQuoteRequests` (expiration à 7 jours vérifiée à chaque lecture des demandes, avec message système),
  `extendQuoteRequestOnProviderReply` (une réponse du prestataire relance le délai de 7 jours).
- Règles appliquées côté serveur mocké : n° 3 (date indisponible → 409), n° 4 (soi-même → 403), n° 7 (masquage).
  Une demande déclinée, expirée ou annulée ferme la conversation (409 `conversation_closed`).
- Hooks : `useQuoteRequests`, `useQuoteRequest`, `useCreateQuoteRequest`, `useDeclineQuoteRequest`,
  `useCancelQuoteRequest`, `useConversations`, `useMessages`, `useSendMessage`, `useMarkConversationRead`,
  `useUnreadCount`, `useCreateReport`. Messagerie rafraîchie toutes les 7 s (`MESSAGING_REFRESH_MS`) en attendant le temps réel.
- Utilitaires : `formatEventDate`, `formatMessageTime`, `formatDateTime` (heure de Paris), `CLIENT_TYPE_LABELS`,
  `REPORT_REASON_LABELS`.
- Web :
  - C1 `/prestataires/:slug/demande` (protégée : connexion puis retour). Schéma de saisie à part
    (`packages/common/src/utils/quoteRequestForm.ts`, déplacé du site au lot M9) : les champs HTML sont du texte et le budget est en euros ;
    `toCreateQuoteRequestInput` convertit en nombres et centimes. Après l'envoi : ouverture de la conversation (`?envoyee=1`).
    Date : champ natif (pas de Calendar shadcn) + vérification des jours pris avant l'envoi.
  - C2/C3 et S3 : une seule page par écran avec `side` en paramètre (`RequestsPage`, `RequestDetailPage`), onglets
    En cours / Réservations / Terminées (gardés dans `?onglet=`), « Poser une question », « Décliner » (motifs suggérés),
    « Annuler la demande ».
  - C4/S5 : `MessagesPage` partagée (liste + fil sur ordinateur, l'un ou l'autre sur téléphone), messages système
    centrés, avertissement « coordonnées masquées », Entrée pour envoyer, pastille de non-lus dans le menu.
  - `components/ReportDialog.tsx` : bouton « Signaler » réutilisable (message aujourd'hui, profil et avis plus tard).
- Playwright : `e2e/request.spec.ts` (parcours 1 et 7).

## Ce que contient le lot 3

- Recherche « serveur » : `searchProviders` (`packages/common/src/mocks/search.ts`, fonction pure testée) : catégorie (une
  catégorie principale inclut ses sous-catégories), origines, texte (sans accents), ville, date (règle n° 3), budget (les
  « sur devis » restent), invités, note, vérifié ; tri pertinence (note pondérée par le nombre d'avis) / note / prix ;
  pagination (12 par page).
- Handlers : `GET /api/providers` (recherche), `/api/providers/:slug` (profil public), `/:id/reviews`, `/:id/unavailable-dates`.
- Hooks : `useProviderSearch`, `useProvider`, `useProviderReviews`, `useUnavailableDates`, `useCulturalOrigins`.
- Utilitaires partagés : `formatOfferingPrice`, libellés français (`EVENT_TYPE_LABELS`, `LEGAL_TYPE_LABELS`, `languageLabel`).
- Web : filtres dans l'adresse en français (`features/search/lib/searchParams.ts` : `categorie`, `origines`, `ville`,
  `date`, `budget` en euros, `invites`, `note`, `verifie`, `tri`, `page`) ; accueil (P1) avec recherche Quoi/Où/Quand ;
  résultats (P2) ; pages catégorie (P4) avec titre pour Google (`usePageMeta`) ; profil (P5) avec galerie + visionneuse,
  formules, calendrier de disponibilités en lecture, avis, politique d'annulation, bouton « Demander un devis ».
- Transition douce entre les pages publiques (Motion, respecte « réduire les animations »).
- Thème : tokens de la maquette v1 appliqués (`packages/config/tailwind/theme.css`, copie JSON dans `tokens.json`). Nom et logo Wenzee depuis le 23/11/2026 (voir « Changement de marque »). Maquette : `/mnt/project-files/maquette/` et https://claude.ai/artifact/9bkx1UDkFjBKFEKMGTrVGv.

## Ce que contient le lot 2

- Composants shadcn/ui : Input, Textarea, Label, Select, Dialog, Tabs, Avatar, DropdownMenu, Form (React Hook Form).
  Composants maison : `Rating` (étoiles accessibles), `EmptyState`. Le Calendar arrivera avec le formulaire de demande (lot 4).
- Session dans Zustand (`apps/web/src/stores/session.ts`), gardée dans le localStorage ; le jeton part avec chaque appel API.
- Handlers MSW : `GET /api/auth/demo-accounts`, `POST /api/auth/demo-sign-in`, `GET /api/me`.
- 4 gabarits (public, client, pro avec menu latéral, admin) et le **routeur complet** : chaque page future a déjà son
  adresse et ses gardes, avec un contenu « Bientôt disponible (lot N) ».
- Gardes : `<RequireAuth />` et `<RequireAuth role="provider|admin" />` ; retour sécurisé avec `?retour=` (`safeRedirect`).
- Page de connexion de démo (`/connexion`), déconnexion (`/deconnexion`), bascule client ↔ prestataire, raccourci « Mon espace »,
  « Réinitialiser les données de démo » dans le menu du compte.

## Ce que contient le lot 1

- Schémas Zod de toutes les entités MVP (User, ProviderProfile, Category, CulturalOrigin, Offering, Media,
  Unavailability, QuoteRequest, Quote, QuoteLine, Booking, Conversation, Message, Review, Report, ModerationAction),
  des formulaires et des vues de l'API.
- Règles 1, 2, 3, 4, 6, 7, 8, 9 (voir [`regles-metier.md`](regles-metier.md)).
- `ApiClient` complet (≈ 50 opérations) et `createHttpApiClient` avec toutes les routes.
  **Handlers MSW existants** : `GET /api/categories`, `/api/cultural-origins`, `/api/providers/featured`.
  Les autres arrivent avec leur lot.
- Seed (26 prestataires, 3 comptes de démo, demandes dans chaque statut) + `mockDb` avec persistance.

## Questions en suspens pour Mouss

La liste complète (choix actuel, impact, échéance) est dans [`questions-ouvertes.md`](questions-ouvertes.md).

- Menu latéral pro en brun (`bg-sidebar`) à faire avec le tableau de bord S2 (lot 5).
- Préfixe des paquets : garder `@afro/…` ou passer à `@wenzee/…` (lot 11).

## Écarts assumés par rapport à la conception

- `Notification`, `Payment`, `Dispute`, `Favorite` : pas de schéma au MVP (prévu).
- `Quote.lines` : les lignes sont renvoyées dans le devis (pas de route séparée pour `QuoteLine`).
- `Booking` a en plus `quoteRequestId` et `cancelledAt` (pratique pour les écrans et la règle n° 9).
- `ProviderProfile.postalCode` peut être vide pour un brouillon d'onboarding.
- Lot 7 : modifier un profil déjà publié ne le renvoie pas en validation (choix de Mouss pour l'instant, voir [`questions-ouvertes.md`](questions-ouvertes.md) n° 1).
- Lot 8 : pas de notification au prestataire après une décision (le modèle `Notification` arrive avec les emails, lot 11) ;
  il voit son nouveau statut et le motif dans son espace.
- Lot 7 : pas d'upload réel au MVP mocké, les photos sont des « data URL » (vrai stockage au lot 10 avec Supabase).
- Page d'accueil : « à la une » = les 8 profils publiés les mieux notés (en attendant la mise en avant payante).
