# Reports à faire dans l'app mobile

Demande de Mouss (27/11/2026) : **les nouveautés du site ne sont pas reportées tout de suite dans l'app mobile.**
On les note ici, et on les fera dans l'app plus tard, en lots dédiés (voir [`sprint-mobile.md`](sprint-mobile.md)).

> **À tenir à jour dans chaque PR du site** : toute fonctionnalité, tout champ ou tout changement de comportement
> qui existe sur le site mais pas dans l'app est ajouté ici. Quand un report est fait, on le coche avec la date et le
> numéro de PR.

> **Report repris le 26/12/2026** (Mouss). Ordre : M-31, M-26, M-27, M-29, M-28, M-30, M-32. Les mentions « App en pause »
> plus bas datent du 24/12.

Rappels pour l'app : textes dans `packages/common/src/i18n/fr.ts` **et** `en.ts` ; tests Jest + Testing Library
React Native ; les schémas, hooks et le faux serveur de `@afro/common` sont **déjà partagés** (rien à refaire côté
données, seulement les écrans).

## Refonte de « Mon compte » (site, 27/11/2026)

Détail côté site : [`docs/account-redesign-validation.md`](../docs/account-redesign-validation.md).
Écrans mobiles concernés : `apps/mobile/src/features/account/` (`AccountInfoScreen`, `NotificationsScreen`,
`useSaveAccount`).

| #   | Report                                                                                                                                                                                                              | Déjà prêt dans `@afro/common`                                                                        | Fait              |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | ----------------- |
| M-1 | **Ville** du compte : champ facultatif dans « Mes informations »                                                                                                                                                    | `user.city`, `accountFormSchema.city`, `accountDefaults`, `toUpdateMeInput`, `PATCH /me`             | ✅ 30/11/2026 #90 |
| M-2 | **Photo de profil** : choisir une image (expo-image-picker), aperçu, enregistrer, retirer ; l'afficher dans l'en-tête du compte                                                                                     | `user.avatarUrl`, `accountFormSchema.avatarUrl` (data URL au MVP, Supabase Storage au lot 10)        | ✅ 02/12/2026 #91 |
| M-3 | **Changer son mot de passe** (actuel, nouveau, confirmation, règles cochées en direct) ; message pour un compte Google / Apple                                                                                      | `useChangePassword`, `changePasswordFormSchema`, erreurs `wrong_password` / `no_password` traduites  | ✅ 30/11/2026 #90 |
| M-4 | « Membre depuis {mois année} » sous le nom                                                                                                                                                                          | `user.createdAt` (le site formate en UTC avec `Intl`, voir `memberSince` dans `accountSections.ts`)  | ✅ 30/11/2026 #90 |
| M-5 | Notifications **regroupées** (Messages / Demandes et réservations / Actualités) avec une description par sujet et des interrupteurs ; « Annuler » qui remet les valeurs enregistrées                                | Mêmes `notificationPrefs` ; libellés du site dans `apps/web/src/features/account/lib/accountForm.ts` | ✅ 02/12/2026 #94 |
| M-6 | Avertir avant de quitter un écran du compte avec des modifications non enregistrées                                                                                                                                 | —                                                                                                    | ✅ 02/12/2026 #94 |
| M-7 | Rubrique **Préférences** : affichage des résultats (grille / liste) et « Vider mes favoris », seulement quand l'app aura ces réglages (aujourd'hui : écran Favoris depuis la #80, mais pas de vue liste dans l'app) | —                                                                                                    | ☐                 |

**Important avant M-1 et M-2** : l'app renvoie déjà la ville et la photo telles quelles quand elle enregistre le
compte (elle part de `accountDefaults(user)`), donc **elle ne les efface pas**. Ne pas casser ce comportement en
construisant l'envoi à la main.

## Comptes client et prestataire séparés (site, 09/12/2026)

| #    | Report                                                                                                                                                                            | Fait          |
| ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| M-22 | Choix du type à l'inscription (Google compris), plus de « mode pro », chaque compte sur son espace, fiche du prestataire en aperçu, « Mon compte » du prestataire (`/pro/compte`) | ✅ 23/12/2026 |

## Accueil en feed de découverte (site, 06/12/2026)

Détail côté site : [`docs/feed-accueil-validation.md`](../docs/feed-accueil-validation.md). L'app ouvre sur la Recherche
(rangées, catégories) : le feed n'y est **pas** porté pour l'instant (demande de Mouss : site seulement).

| #   | Report                                                                                                                           | Déjà prêt dans `@afro/common`                                                                                                                                                      | Fait |
| --- | -------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| M-8 | Feed de photos en colonnes (masonry), pilules de filtre (Tout, Mariage, Anniversaire, Baptême, familles…), cœur sur chaque photo | `useInfiniteProviderSearch`, `useCategories` ; logique du site dans `apps/web/src/features/home/lib/` (`feedFilters.ts`, `masonry.ts`, à déplacer dans `common` si l'app l'adopte) | ☐    |

## Modal « Se connecter ou s'inscrire » (site, 06/12/2026)

Détail côté site : [`docs/auth-modal-validation.md`](../docs/auth-modal-validation.md). L'app a ses propres écrans de
connexion et d'inscription : rien à reporter tel quel, seulement la confirmation du mot de passe à l'inscription.

| #   | Report                                                                               | Déjà prêt dans `@afro/common`                                                                                 | Statut        |
| --- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------- | ------------- |
| M-9 | Inscription : champ « Confirmation du mot de passe » (message si les deux diffèrent) | `signUpWithConfirmFormSchema`, `authFormMessages.passwordMismatch` (déjà traduit : `errors.passwordMismatch`) | ✅ 23/12/2026 |

## Messagerie : actions sur plusieurs conversations (site, 10/12/2026)

Côté serveur : PR 1 (#138) ; écran du site : PR 2 ; app : PR 3. Textes et logique de sélection déjà partagés
(`utils/conversationSelection.ts`, `messages.selection` de l'i18n). L'app n'a **aucun code changé** : elle cache déjà les
conversations supprimées sur le site, mais affiche les archivées avec les autres (question n° 81).

| #    | Report                                                                                                                                             | Déjà prêt dans `@afro/common`                                                                                                                                                                                                       | Statut               |
| ---- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| M-10 | Mode sélection dans la liste des Messages : cocher des conversations, puis Lu / Non lu / Archiver (Désarchiver) / Supprimer ; filtre « Archivées » | `useUpdateConversations`, `updateConversations(ids, action)`, `conversationActionSchema`, `archived` dans le résumé, `selectionActions`, `toggleAllVisible`, `keepVisibleSelection`, `isInArchiveView`, textes `messages.selection` | ✅ PR 3 (10/12/2026) |

## Refonte Événements : parcours de création (site, 10/12/2026)

PR 1 (#141, modèle et base), PR 2 (#142, parcours du site) puis PR 3 (page « Mon événement » du site). Avant le 23/12/2026, l'app gardait son formulaire en 3 étapes
(`validateEventStep`, fourchette de budget) et n’envoyait ni montant ni prestations : le serveur s’en accommode
(`resolveEventBudget`, question n° 82).

| #    | Report                                                                                                                                                                                                                                                | Déjà prêt dans `@afro/common`                                                                                                                                                                              | Statut   |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| M-11 | Parcours « Créer un événement » en 5 étapes (Type, Date et lieu, Invités, Budget exact, Prestations) + récapitulatif + « Ton événement est prêt » ; même parcours pour la modification                                                                | `validateEventFlowStep`, `EVENT_FLOW_STEP_FIELDS`, `emptyEventFlowDraft`, `flowDraftFromEvent`, `draftBudgetAmount`, `SUGGESTED_EVENT_NAMES`, `suggestedGroups`, `categoryGroups`, `budgetRangeFromAmount` | ✅ 23/12 |
| M-12 | Page « Mon événement » : bandeau, onglets Vue d'ensemble / Budget / Prestataires, jauge du budget (`react-native-svg`, déjà installé), « Devis reçus », « Ajouter un budget », détail par prestataire, « À trouver » ; suppression dans le menu « ⋮ » | `computeEventBudget` (avec `pending`), `eventBudgetLineState`, `groupsToFind`, `ringGeometry`                                                                                                              | ✅ 23/12 |

## « Ajouter un prestataire » par la recherche du site (site, 10/12/2026)

Le site n'a plus de page « Ajouter un prestataire » : il ouvre sa recherche avec `?evenement=<id>` (bandeau
« Pour : … », bouton « Ajouter » sur chaque carte). L'app a déjà son propre « Ajouter à un événement » en bottom sheet
(`AddToEventSheet`) et son écran d'ajout : **rien à reporter tout de suite**. À décider plus tard : aligner l'app
(ouvrir sa Recherche avec le même paramètre, que `filtersFromParams` ignore déjà) ou garder son écran.

| #    | Report                                                                                                                        | Déjà prêt dans `@afro/common`                                                                                   | Statut         |
| ---- | ----------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | -------------- |
| M-13 | (À décider) Recherche « pour un événement » : `evenement` dans les paramètres de la Recherche, bandeau, « Ajouter » par carte | `paramsFromFilters`, `useEvent`, `useAddEventProvider` (logique du site : `features/events/lib/eventSearch.ts`) | Note seulement |

## Barre des pages racines d'onglet, révélée au défilement (site, 11/12/2026)

Sur le site (téléphone), Favoris, Mes événements, Messages et Profil montrent une barre fine avec le titre quand le grand titre
sort de l'écran (`useTabRootHeader`). Dans l'app, même nom et même comportement depuis le 24/12/2026
(`components/dynamic-header`).

| #    | Report                                                                                                                                                              | Déjà prêt dans `@afro/common` / l'app                                          | Statut        |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | ------------- |
| M-14 | Écrans d'onglet Favoris, Événements, Messages, Compte : barre qui apparaît en fondu (titre au centre, sans Retour ; « + » sur Événements) quand le grand titre sort | `components/dynamic-header` (`useDynamicHeader`, `DynamicHeader`) à réutiliser | ✅ 24/12/2026 |

## Autocomplétion des villes (site, 10/12/2026)

| #    | Report                                                                                                                              | Déjà prêt dans `@afro/common`                                           | Statut   |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- | -------- |
| M-15 | Communes de France proposées pendant la frappe (création d'événement, « Où ? » de la Recherche), code postal rempli s'il est unique | `useCommuneSearch`, `searchCommunes`, `singlePostalCode`, `geoHandlers` | ✅ 23/12 |

## Refonte de « Mes événements » (site, 11/12/2026)

Sur le site, la liste a des puces Tous / À venir / En cours / Passés (filtre dans l'adresse), une recherche (nom et
ville, sans accents), un tri par période, une carte avec pastille de période, barre du budget engagé et menu ⋮
(Modifier, Supprimer). L'app garde sa liste actuelle (statuts `computeEventStatus`).

| #    | Report                                                                                                                                                         | Déjà prêt dans `@afro/common` / le site                                                                                                                                           | Statut   |
| ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| M-16 | « Mes événements » : puces par période avec nombres, recherche, tri (en cours, à venir, passés), carte avec période, barre du budget, « Budget final », menu ⋮ | `eventPeriod`, `EVENT_PERIOD_LABELS`, `EventSummary.budget`, `budgetPercent` ; logique pure du site à déplacer dans `@afro/common` si besoin : `features/events/lib/eventList.ts` | ✅ 23/12 |

## Retour après la création ou la modification d'un événement (site, 11/12/2026)

Sur le site, le retour depuis « Mon événement » rouvrait le parcours de création ou de modification ; corrigé (le
parcours ne reste plus dans l'historique). **L'app n'a pas ce défaut**, rien à reporter, constaté dans
`apps/mobile/src/features/events/EventFormScreen.tsx` : les étapes sont un état local (pas des écrans) ; après une
création, `router.replace` vers l'événement (pas d'écran de succès) ; après une modification, `router.back()` (ou
`router.replace` sans historique). Seul point à vérifier sur un vrai téléphone : la création depuis une fiche
prestataire fait `router.navigate(backTo + ?CREATED_EVENT_PARAM=…)`, qui devrait revenir à la fiche déjà ouverte plutôt que
d'en empiler une seconde (comportement d'expo-router, non testé ici).

## Espace prestataire refait (site sur téléphone, 16 et 17/12/2026)

Mouss (17/12) : reporter toute la refonte dans l'app. Maquettes validées :
`/mnt/project-files/maquette-espace-pro/telephone-*/` ; détail par écran dans `avancement.md` (sprints T1 à T7).

| #    | Report                                                                                                                                                                                                                                                                          | Statut        |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| M-24 | T1 tableau de bord (✅ 23/12/2026) · T2 demandes (recherche, filtres, tri ; ✅ 23/12/2026) · T3 détail d'une demande (✅ 23/12/2026) · T4 page « Réservations » (✅ 23/12/2026) · T5 agenda (✅ 24/12/2026) · T6 messages (✅ 24/12/2026) · T7 ma page publique (✅ 24/12/2026) | ✅ 24/12/2026 |

## Petits écarts

| #    | Report                                                                                           | Statut        |
| ---- | ------------------------------------------------------------------------------------------------ | ------------- |
| M-23 | Partager la fiche d'un prestataire (panneau de partage du téléphone)                             | ✅ 23/12/2026 |
| M-25 | Messages : filtre « Réservations » (Toutes, Non lus, Devis, Réservations, Archivées sur le site) | ✅ 24/12/2026 |

## Plus tard

Les autres nouveautés du site déjà absentes de l'app sont suivies dans
[`questions-ouvertes.md`](questions-ouvertes.md) ;
elles pourront être rangées ici au fil des prochaines PR.

## Invités d'un événement (site, 17/12/2026)

Sur le site, « Mon événement » a un onglet « Invités » (PR 1 : données et API dans `@afro/common` ; PR 2 : onglet sur
ordinateur). L'app n'a pas encore d'invités.

| #    | Report                                                                                                                                                                                                                                                                 | Déjà prêt dans `@afro/common` / le site                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | Statut        |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| M-17 | Onglet « Invités » de « Mon événement » : chiffres (invités, réponses, personnes attendues), liste, recherche, filtres, ajout, modification, réponse, suppression ; sélection, actions groupées, export CSV (partage) ; import CSV en 4 étapes (sélecteur de document) | `useEventGuests` et les autres hooks, `summarizeEventGuests`, `findGuestDuplicates`, `eventGuestInputSchema`, `EVENT_GUEST_STATUS_LABELS`, `eventGuestsToCsv`, `eventGuestsCsvFileName`, `parseCsv`, `guessGuestCsvMapping`, `readGuestCsvLines`, `previewGuestCsvImport`, `useImportEventGuests` ; `filterGuests`, `sortGuests`, `guestGroups` (`rules/eventGuestList.ts`) ; modèle d'écran : la version téléphone du site (cartes, fiche et formulaire en panneaux du bas, PR 5a ; sélection, panneau « Importer », import en cartes, PR 5b) | ✅ 23/12/2026 |

## Demande de devis reprise de l'événement (site, 20/12/2026)

Sur le site, « Demander un devis » reprend l'événement d'où l'on vient (`?evenement=`), ou fait choisir l'un de ses
événements à venir ; le prestataire est ajouté à l'événement (`ApiClient.requestEventQuote`, message prérempli par
`buildProviderQuoteDraft`, tous deux dans `@afro/common`).

| #    | Report                                                                                                                                                                                                                                   |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| M-18 | Écran de demande de devis de l'app : événement repris (résumé, disponibilité, demande déjà en cours), choix parmi les événements à venir, formules en cartes, « Ajuster pour ce prestataire », idées de précisions ✅ Fait le 23/12/2026 |

## Filtres enrichis, PR 2 (site, 21/12/2026)

Sur le site, les filtres de recherche proposent plusieurs sous-catégories à la fois (« Type de prestation ») et les
langues parlées. Le moteur (`@afro/common`, Supabase) les connaît déjà ; seul l'écran de l'app manque.

| #    | Report                                                                                                                                                                                                                                                                                                                               |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| M-19 | Panneau Filtres de l'app : sections « Prestations » (après une catégorie) et « Langues », case « Se déplace jusqu'à … » dans Lieu (`findCityCenter`, `travelTo`, PR 3) ; ajouter `subcategories`, `languages` et `travelTo` à `PANEL_DRAFT_KEYS` et aux paramètres de l'écran (`useSearchFilters.ts` de l'app) ✅ Fait le 23/12/2026 |
| M-20 | Type d'événement (PR 4 des filtres, 21/12/2026) : section « Événement » du panneau Filtres de l'app (`eventTypes` dans `PANEL_DRAFT_KEYS`) et choix des types dans le profil prestataire de l'app (`eventTypes`, sans « Autre ») ; ✅ Fait le 23/12/2026                                                                             |

## Page « Mes avis » du client (site, 23/12/2026)

| #    | Report                                                                                                                                                                                                                                                                                          |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| M-21 | Écran « Mes avis » ouvert depuis « Mon compte » : avis à laisser (vers `/avis/[id]`, déjà fait) et avis laissés avec la réponse du prestataire. Prêt dans `@afro/common` : `useBookings('client')` et `groupClientReviews` ✅ Fait le 23/12/2026, avec « Mes réservations » dans « Mon compte » |

## Publier un besoin (site, 24/12/2026)

| #    | Report                                                                                                                                                                                                                                                                                                                                                               |
| ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| M-26 | Écrans « Publier un besoin » (client) et « Opportunités » (prestataire), une fois faits sur le site. Les données et l'API sont prêtes dans `@afro/common` (`useEventNeeds.ts`, `useOpportunities.ts`). À ajouter alors : les notifications `new_need`, `new_proposal`, `need_filled` sur le téléphone (coupées dans `queue_notification`). App en pause (24/12/2026) |

## Budget détaillé d'un événement (site, 25/12/2026)

| #    | Report                                                                                                                                                                                                                                                         |
| ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| M-27 | Postes, dépenses et paiements dans l'onglet Budget, une fois faits sur le site. Les données et les calculs sont prêts dans `@afro/common` (`useEventFinances.ts`, `summarizeEventFinances`, formulaires dans `utils/budgetForm.ts`). App en pause (24/12/2026) |

## Checklist d'un événement (site, 25/12/2026)

| #    | Report                                                                                                                                                                                                                                                                                                                                          |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| M-28 | Onglet Checklist, une fois fait sur le site. Les données et les calculs sont prêts dans `@afro/common` (`useEventChecklist.ts`, `buildChecklist`, `summarizeEventChecklist`). Avec le réglage « Rappel du lundi » (`wantsChecklistReminder`, `setChecklistReminder`), absent aussi de l'écran Notifications de l'app. App en pause (24/12/2026) |

## Comparer les devis (site, 25/12/2026)

| #    | Report                                                                                                                                                                                                                                                                              |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| M-29 | Entrée et écran « Comparer » (deux devis à la fois), une fois finis sur le site. Règles prêtes dans `@afro/common` (`quoteComparison.ts`). Un devis expiré ne compte déjà plus dans le budget de l'app, mais sa ligne ne dit pas encore « devis expiré ». App en pause (24/12/2026) |

## Tutoriel de bienvenue (site, 25/12/2026)

| #    | Report                                                                                                                                                                                                                                                                                                                                              |
| ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| M-30 | Les trois fenêtres du tutoriel à la première connexion, puis la carte « Premiers pas ». « Déjà vu » est prêt dans `@afro/common` (`user.tutorialPending`, `useMarkTutorialSeen` ; carte : `user.gettingStartedPending`, `useDismissGettingStarted`) et partagé avec le site : vu sur l'un, il ne revient pas sur l'autre. App en pause (24/12/2026) |

## Écarts trouvés le 26/12/2026

| #    | Report                                                                                                                       |
| ---- | ---------------------------------------------------------------------------------------------------------------------------- |
| M-31 | Avertissement de l'équipe (`useMyWarnings`, `useAcknowledgeWarning`), affiché jusqu'à « J'ai compris » ✅ Fait le 26/12/2026 |
| M-32 | Suivi des erreurs (Sentry), sur le site seulement depuis la #285                                                             |
