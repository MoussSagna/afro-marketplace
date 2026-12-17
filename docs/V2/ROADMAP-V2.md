# Wenzee V2 : feuille de route produit et technique

> **Statut** : proposition à valider par Mouss (rédigée le 17/12/2026, `dev` à la PR #195).
> **Nature** : document de cadrage. Rien n'est codé ici : aucune table, aucune migration, aucun écran.
> **Pour qui** : Mouss, et les agents qui coderont la V2. Chaque lot de développement part d'une section de ce
> document et des fichiers de [`agents/`](../../agents/README.md), qui restent la mémoire du projet.

Ce document **ne remplace pas** les notes existantes, il les rassemble et les prolonge :

| Document existant                                                                            | Ce qu'il garde                                                      | Ce que ce document ajoute                              |
| -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------ |
| [`agents/v2-organisation-evenements.md`](../../agents/v2-organisation-evenements.md)         | La vision V2 du 06/12/2026 (Naya), budget, invités, RSVP, lots V2-x | Les six piliers, les phases, le modèle cible, les KPIs |
| [`agents/conception/2-modele-de-donnees.md`](../../agents/conception/2-modele-de-donnees.md) | Le modèle du MVP                                                    | Les entités rattachées à l'événement (§ 12)            |
| [`agents/conception/5-back-end-supabase.md`](../../agents/conception/5-back-end-supabase.md) | La stratégie back-end (3 étages, tests de contrat)                  | Son application aux nouveaux domaines (§ 13)           |
| [`agents/questions-ouvertes.md`](../../agents/questions-ouvertes.md)                         | Les questions n° 48 à 60 (V2) et 82 à 84 (événements)               | Les décisions V2 à prendre, numérotées D1 à D20 (§ 18) |
| `/mnt/project-files/maquette-invites/` (fichiers du projet, hors dépôt)                      | La maquette et le plan en 5 PR de l'onglet Invités (en pause)       | Sa place dans la phase 3                               |

---

## Sommaire

1. [Résumé exécutif](#1-résumé-exécutif)
2. [Présentation de Wenzee](#2-présentation-de-wenzee)
3. [Vision produit V2](#3-vision-produit-v2)
4. [État des lieux de l'existant](#4-état-des-lieux-de-lexistant)
5. [Problématiques utilisateurs](#5-problématiques-utilisateurs)
6. [Personas et besoins](#6-personas-et-besoins)
7. [Les six piliers fonctionnels](#7-les-six-piliers-fonctionnels)
8. [Parcours utilisateur complet](#8-parcours-utilisateur-complet)
9. [Roadmap détaillée](#9-roadmap-détaillée)
10. [User stories et critères d'acceptation](#10-user-stories-et-critères-dacceptation)
11. [Architecture fonctionnelle](#11-architecture-fonctionnelle)
12. [Modèle de données cible](#12-modèle-de-données-cible)
13. [Architecture technique recommandée](#13-architecture-technique-recommandée)
14. [Expérience Web et Mobile](#14-expérience-web-et-mobile)
15. [Sécurité et permissions](#15-sécurité-et-permissions)
16. [KPIs](#16-kpis)
17. [Risques et dépendances](#17-risques-et-dépendances)
18. [Questions ouvertes et décisions à prendre](#18-questions-ouvertes-et-décisions-à-prendre)
19. [Plan de livraison et jalons](#19-plan-de-livraison-et-jalons)
20. [Glossaire métier](#20-glossaire-métier)

Légende utilisée partout :

| Symbole | Sens                                                                                 |
| ------- | ------------------------------------------------------------------------------------ |
| ✅      | **Déjà développé** : présent dans le code de `dev`, testé                            |
| 🟡      | **Partiellement développé** : une partie existe (souvent sur le site mais pas l'app) |
| 🔧      | **À améliorer** : existe, mais doit évoluer pour la V2                               |
| 🆕      | **À développer** : n'existe pas dans le code                                         |
| 🔍      | **À étudier** : demande une décision, une maquette ou une étude avant de coder       |

---

## 1. Résumé exécutif

**Le constat.** Wenzee est aujourd'hui une marketplace de prestataires afro **fonctionnelle** : recherche façon
Airbnb, fiches, demandes de devis, devis versionnés, réservations, messagerie temps réel, avis, espace prestataire
complet, back-office admin, site + app mobile, back-end Supabase avec RLS et tests de contrat. Un **planificateur
d'événements** existe déjà : un client crée un événement (type, date, ville, invités, budget exact, prestations
souhaitées), y ajoute des prestataires, leur demande des devis en une fois, retient ceux qu'il veut, et voit une
jauge de budget (engagé / reçu / reste).

**L'ambition V2.** Faire de cet événement le **centre de l'expérience client** : un « cockpit » qui accompagne le
client de la création de l'événement au jour J (budget, prestataires, invités, tâches, planning, documents,
inspiration, collaboration, puis un assistant). La marketplace reste le moteur : c'est elle qui remplit le budget et
la liste des prestataires.

**Les choix structurants proposés** (détaillés aux § 11 à 15, à valider au § 18) :

1. **On construit sur l'existant, on ne reconstruit pas.** L'entité `Event`, les tables `events` / `event_providers`,
   la chaîne `QuoteRequest → Quote → Booking`, la jauge `BudgetRing`, le parcours de création en 5 étapes et la page
   « Mon événement » à onglets sont la base de la V2.
2. **L'événement est la racine.** Toute nouvelle donnée (dépense, invité, tâche, document…) porte un `eventId` et
   hérite des droits de l'événement, par **une seule fonction SQL d'accès** (`event_role(event_id)`), prête pour les
   collaborateurs de la phase 5.
3. **Même architecture back-end** : Supabase (tables + RLS, fonctions SQL pour les actions multi-tables, Edge
   Functions seulement pour parler au monde extérieur), une 2e implémentation de l'`ApiClient` à côté du faux
   serveur MSW, tests de contrat joués sur les deux. Aucune nouvelle technologie n'est imposée.
4. **Rien de financier n'est déduit à tort** : un devis **reçu** n'est jamais une dépense ; un devis **accepté**
   crée un **engagement** ; un montant n'est **payé** que lorsque le client le déclare (le paiement reste hors
   plateforme, décision du MVP).
5. **La progression est calculée, jamais saisie** : à partir des tâches terminées, dont certaines se cochent
   seules quand un fait réel se produit (prestataire réservé, budget renseigné, invitations envoyées).
6. **Calculs dans `@afro/common/rules`** (fonctions pures testées), partagés par le site, l'app, le faux serveur et
   l'adaptateur Supabase : mêmes chiffres partout.
7. **Ordre** : cockpit et budget d'abord (P0), invités et organisation ensuite (P1), collaboration, inspiration et
   assistant enfin (P2). Le site d'abord, l'app mobile en fin de chaque phase (habitude actuelle de Mouss, à
   confirmer, décision D2).

**Ce que Mouss doit trancher en priorité** : D1 (prérequis avant la phase 1), D2 (rythme de l'app mobile), D3 (forme
de la navigation du cockpit sur ordinateur), D5 (rattacher les demandes envoyées hors événement) et D7 (catégories
de budget). Voir [§ 18](#18-questions-ouvertes-et-décisions-à-prendre).

---

## 2. Présentation de Wenzee

| Sujet       | Aujourd'hui (vérifié dans le dépôt et `agents/`)                                                                                            |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Produit     | Marketplace de prestataires afro pour les événements (traiteurs, DJ, danse, show, speakers, beauté, déco, tenues…), lancement Île-de-France |
| Catalogue   | 8 familles, 50 sous-catégories (démo)                                                                                                       |
| Modèle      | **Devis d'abord** (pas de réservation directe), une demande = un prestataire, paiement **hors plateforme**, gratuit pour les prestataires   |
| Comptes     | **Séparés** depuis le 09/12/2026 : un compte est client **ou** prestataire (`User.accountType`), admin à part (`User.isAdmin`)              |
| Plateformes | Site (`apps/web`, React 19 + Vite) responsive ordinateur / téléphone ; app (`apps/mobile`, Expo + Expo Router)                              |
| Back-end    | Supabase (S0 → S12 terminés le 03/12/2026) ; la prod (`main`, v0.3.0) tourne encore sur les données de démo MSW                             |
| Charte      | Ivoire `#fdf7f0`, brun profond `#2b1a12`, terre intense `#7a1f0e`, sable, soleil `#f3b618`, ocre `#d9822b`, argile ; police Nunito          |
| Méthode     | Petites PR vers `dev`, tests unitaires + fonctionnels + Playwright, `agents/` à jour dans chaque PR, maquette validée avant tout écran      |

---

## 3. Vision produit V2

### 3.1 La promesse

> **Wenzee, l'assistant qui organise ton événement de A à Z, avec les meilleurs prestataires afro.**

Aujourd'hui, le client vient sur Wenzee **le jour où il cherche un traiteur**. En V2, il y revient **chaque semaine
pendant des mois** : pour suivre son budget, cocher ses tâches, voir qui a confirmé, partager le planning du jour J
avec sa famille et ses prestataires.

### 3.2 Les inspirations, traduites en principes

| Inspiration                | Ce qu'on en garde pour Wenzee                                                                              | Ce qu'on n'en garde pas                  |
| -------------------------- | ---------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| Airbnb                     | Parcours guidés en étapes (déjà fait pour la recherche et la création d'événement), une action par écran   | La réservation directe                   |
| Pinterest                  | Moodboards, « enregistrer » une photo de prestataire dans une collection, grille en colonnes (déjà : feed) | Le réseau social public                  |
| Notion                     | Un espace par événement, tâches attribuées, collaborateurs, partage en lecture seule                       | La page blanche : tout est pré-structuré |
| Applis de wedding planning | Budget par poste, liste d'invités et RSVP, checklist par échéance, planning du jour J                      | Le site de mariage public                |

### 3.3 Ce qui ne change pas

- **La marketplace reste au cœur** : chaque module renvoie vers la recherche (« Trouver un traiteur »), et chaque
  devis accepté alimente le budget et le planning.
- **Devis, pas réservation directe.** Pas de paiement en ligne en V2 (Stripe Connect reste « plus tard »).
- **Comptes séparés** : le cockpit est réservé aux comptes **client**. Les prestataires voient seulement ce qu'on
  leur partage (planning qui les concerne, moodboard partagé), décision D14.
- **Pas de nouvelle direction artistique** : charte, composants et Nunito actuels.

### 3.4 Hors périmètre V2 (déjà noté ailleurs)

- Les **événements publics** (appel d'offres, candidatures de prestataires) : note du 29/11/2026, à garder pour
  après la V2 (questions n° 60 et suivantes).
- La **billetterie** (battles, concerts, galas) : autre produit (question n° 60).
- Le **paiement en ligne**, les commissions, la mise en avant payante.

---

## 4. État des lieux de l'existant

Inventaire fait le 17/12/2026 sur `dev` (#195), en lisant le code et pas seulement la documentation.

### 4.1 Architecture du dépôt

```
apps/web/            Site : React 19, Vite, Tailwind v4, shadcn/ui (Radix), Motion, React Router, TanStack Query,
                     Zustand, React Hook Form + Zod, vaul (panneaux du bas). Tests Vitest + Testing Library + MSW,
                     Playwright (environ 50 parcours dans e2e/, + e2e-supabase/).
apps/mobile/         App : Expo SDK 58, Expo Router, NativeWind, Reanimated, @gorhom/bottom-sheet, react-native-svg,
                     i18next (fr + en), AsyncStorage. Tests Jest + jest-expo + Testing Library React Native.
packages/common/     @afro/common, sans composant visuel : schemas/ (Zod, source de vérité), types/, rules/
                     (fonctions pures), api/ (ApiClient, client HTTP, client Supabase), queries/ (hooks TanStack
                     Query), mocks/ (seed, base en mémoire, handlers MSW), utils/, i18n/.
packages/config/     TypeScript, ESLint, thème Tailwind partagé (tokens de la charte).
supabase/            19 migrations, 16 fichiers de tests pgTAP, seed.sql généré, modèles d'e-mails.
agents/              La mémoire du projet (produit, architecture, conventions, règles, avancement, questions).
docs/                Fiches de validation visuelle par écran (*-validation.md).
```

### 4.2 Fonctionnalités, par domaine

| Domaine                 | Site | App | Back-end Supabase | Détail                                                                                                                                                                       |
| ----------------------- | ---- | --- | ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Comptes et connexion    | ✅   | ✅  | ✅ S2, S12        | E-mail + mot de passe, code à 6 chiffres, Google (PKCE), mot de passe oublié, suppression RGPD                                                                               |
| Comptes séparés         | ✅   | 🟡  | ✅                | Site fait (PR A et B) ; **PR C de l'app jamais faite** (« Passer en mode client » encore présent)                                                                            |
| Découverte et recherche | ✅   | ✅  | ✅ S3             | Feed façon Pinterest (site), recherche guidée façon Airbnb, filtres, catégories, fiche prestataire                                                                           |
| Favoris                 | ✅   | ✅  | ✅ S10b           | Table `favorites`, synchronisés avec le compte                                                                                                                               |
| Demandes de devis       | ✅   | ✅  | ✅ S5             | Une demande = un prestataire, expiration à 7 jours, statuts `pending → quoted → accepted` / `declined` / `expired` / `cancelled`                                             |
| Devis                   | ✅   | ✅  | ✅ S6             | Lignes, total calculé, acompte en %, validité, versions (`superseded`), refus                                                                                                |
| Réservations            | ✅   | ✅  | ✅ S6             | Créées à l'acceptation, montants et politique d'annulation **copiés**, `paymentMode = offline`, acompte calculé, annulation avec remboursement affiché                       |
| Messagerie              | ✅   | ✅  | ✅ S5             | Temps réel (Realtime), masquage des coordonnées avant réservation, messages système, sélection (lu, archiver, supprimer). Pièces jointes : **schéma seulement**, pas d'écran |
| Avis                    | ✅   | ✅  | ✅ S7             | Après réservation terminée, réponse du prestataire, signalement                                                                                                              |
| Espace prestataire      | ✅   | 🟡  | ✅ S4             | Site refait (sprints 1-7 + T1-T7) ; l'app a l'ancien mode pro (report demandé par Mouss le 17/12)                                                                            |
| Back-office admin       | 🟡   | —   | ✅ S9             | Refonte en cours (gabarit #192, liste des prestataires #195) ; journal `moderation_actions`                                                                                  |
| Tâches de nuit          | —    | —   | ✅ S11a           | `pg_cron` : terminer les réservations passées, expirer les demandes, purger les événements supprimés                                                                         |
| E-mails transactionnels | 🆕   | 🆕  | 🆕                | Seuls les e-mails d'authentification Supabase existent ; lot 11 (service d'envoi) pas commencé ; aucune Edge Function                                                        |
| Notifications           | 🆕   | 🟡  | 🆕                | Préférences par sujet et canal (`notificationPrefs`) enregistrées, mais **aucune notification n'est créée** ni envoyée                                                       |

### 4.3 Le planificateur d'événements (la base de la V2)

| Élément                                                                                                                                                 | État | Où                                                                                                                                     |
| ------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Entité `Event` (type, nom, date, ville, CP, invités prévus, fourchette, **budget exact privé**, prestations souhaitées, description, suppression douce) | ✅   | `schemas/event.ts`, tables `events` (S8 + migration `20261211100000_evenements_budget_prestations.sql`)                                |
| Prestataires de l'événement (`EventProvider`), statut **calculé** depuis la demande liée (`added → requested → received → retained / booked / closed`)  | ✅   | `rules/event.ts` (`computeEventProviderStatus`), table `event_providers`, fonction SQL `event_provider_status`                         |
| Demander les devis en une fois (une demande par prestataire, mêmes règles)                                                                              | ✅   | RPC `request_event_quote`, `RequestQuotesPage`                                                                                         |
| Retenir un prestataire                                                                                                                                  | ✅   | RPC `set_event_provider_retained`                                                                                                      |
| Budget : total exact, **engagé** (devis acceptés), **devis reçus** (envoyés, non comptés), reste, dépassement, %                                        | ✅   | `computeEventBudget`, `summarizeEventBudget`, `eventBudgetLineState` ; vue `my_events` (dernier devis)                                 |
| Jauge circulaire SVG maison                                                                                                                             | ✅   | `BudgetRing` (site), `ringGeometry` (common, prête pour `react-native-svg`)                                                            |
| Parcours de création en 5 étapes + récap + succès (site)                                                                                                | ✅   | `features/events/components/flow`, `validateEventFlowStep`                                                                             |
| Page « Mon événement » : bandeau, onglets **Vue d'ensemble / Budget / Prestataires**, « À trouver » (`groupsToFind`)                                    | ✅   | `EventDetailsPage.tsx` (`?onglet=`)                                                                                                    |
| « Mes événements » : périodes (à venir / en cours / passés), recherche, tri, barre de budget                                                            | ✅   | `eventPeriod`, `EventCard`                                                                                                             |
| Recherche « pour un événement » (`/recherche?evenement=`), « Ajouter » depuis une carte                                                                 | ✅   | `eventSearch.ts`, `useEventSearchContext`                                                                                              |
| App mobile : liste, création **en 3 étapes (ancienne)**, détail sans jauge ni onglets, ajout par panneau du bas                                         | 🟡   | `apps/mobile/src/features/events/` ; reports M-11, M-12, M-16 non faits                                                                |
| Budget par **catégorie**, **dépenses manuelles**, **acomptes / soldes / payé**                                                                          | 🆕   | —                                                                                                                                      |
| Invités, RSVP, invitations                                                                                                                              | 🔍   | Maquette + plan en 5 PR prêts (`/mnt/project-files/maquette-invites/`), **en pause** jusqu'à la fin de la refonte admin (Mouss, 17/12) |
| Tâches, planning du jour J, documents, notes, activité, collaborateurs, moodboards, assistant                                                           | 🆕   | —                                                                                                                                      |

### 4.4 Ce qui est réutilisable tel quel pour la V2

- **Patterns d'écran** : `MobilePageHeader`, `MobileHeaderButton`, `SpaceSidebar` (menu latéral brun partagé pro +
  admin), `EmptyState`, `ConfirmDialog`, `Drawer` (vaul), `DropdownMenu`, `Tabs`, toasts, `CityCombobox`,
  `AdminTable` (tableau qui devient cartes sur téléphone), `AppBottomSheet` côté app.
- **Patterns de données** : schémas Zod → types déduits, `RuleResult`, montants en centimes, dates ISO UTC,
  statuts calculés plutôt que stockés, suppression douce, vues pour masquer les colonnes privées, erreurs métier SQL
  `hint = 'statut:code'`, journal append-only (`moderation_actions`), tâches `pg_cron`, Realtime.
- **Patterns de test** : tests de contrat (`api/contract/*.contract.ts`) joués sur le faux serveur et Supabase,
  pgTAP pour la RLS, Playwright en 390 × 844 et 1280 × 800, `pinClockAtNoonUtc()`.

### 4.5 Les écarts à combler avant ou pendant la V2

| Écart                                                                                    | Impact V2                                             | Traité où                      |
| ---------------------------------------------------------------------------------------- | ----------------------------------------------------- | ------------------------------ |
| La prod n'est pas encore sur Supabase (MSW) ; réglages Vercel / Auth de `dev` à finir    | Les données V2 (invités, budget) doivent être réelles | Prérequis P-1 (§ 9.1)          |
| App mobile en retard sur les événements (M-11, M-12, M-16) et les comptes séparés (PR C) | Porter la V2 dans l'app sans ce socle serait coûteux  | Prérequis P-2, décision D2     |
| Une demande envoyée **depuis une fiche** n'est rattachée à aucun événement               | Ses devis n'entrent pas dans le budget de l'événement | Phase 2, décision D5           |
| Pas de modèle `Notification` ni d'e-mails transactionnels                                | Rappels, RSVP, échéances                              | Phase 1 (socle) puis phase 4   |
| Buckets Storage **publics** seulement (`provider-media`, `avatars`)                      | Documents et photos privés de l'événement             | Phase 1 (socle), § 13.5        |
| `Event.guestCount` = invités **prévus**, sans lien avec une liste                        | Distinguer prévus / enregistrés / attendus            | Phase 3 (choix de la maquette) |

---

## 5. Problématiques utilisateurs

| #   | Problème du client aujourd'hui                                                                            | Conséquence                                     | Réponse V2                                           |
| --- | --------------------------------------------------------------------------------------------------------- | ----------------------------------------------- | ---------------------------------------------------- |
| 1   | Les informations sont éparpillées : devis dans les messages, invités sur WhatsApp, budget dans un tableur | Oublis, doublons, stress                        | Cockpit unique par événement (pilier 1)              |
| 2   | Il ne sait pas si son budget tient : il compare des devis de formats différents                           | Mauvaises surprises, dépassement découvert tard | Budget par poste, comparateur de devis (pilier 2)    |
| 3   | Il confond « on m'a fait un devis » et « je me suis engagé »                                              | Budget faussé                                   | Quatre états distincts : reçu, accepté, engagé, payé |
| 4   | Il oublie les acomptes et les soldes à verser                                                             | Retards, tensions avec les prestataires         | Échéancier acompte / solde, alertes                  |
| 5   | Il ne sait pas combien de personnes viendront vraiment (accompagnants, enfants)                           | Traiteur et salle mal dimensionnés              | Liste d'invités, RSVP, totaux attendus (pilier 3)    |
| 6   | Il ne sait pas quoi faire et quand (« quand réserver le DJ pour un mariage en juin ? »)                   | Prestataires déjà pris                          | Checklist par type avec échéances (pilier 4)         |
| 7   | Le jour J, personne n'a le même horaire                                                                   | Retards, prestataires mal informés              | Planning du jour J partagé (pilier 4)                |
| 8   | Il organise rarement seul (conjoint, famille, témoins)                                                    | Un seul compte, des captures envoyées à la main | Collaborateurs et rôles (pilier 5)                   |
| 9   | Il a des idées en photos mais ne sait pas les transmettre aux prestataires                                | Résultat éloigné de ses attentes                | Moodboards partageables (pilier 5)                   |
| 10  | Il manque d'expertise (« 100 personnes, combien de plats ? »)                                             | Décisions au hasard                             | Assistant qui lit les vraies données (pilier 6)      |

Côté **prestataire**, la V2 apporte : des demandes mieux qualifiées (budget par poste, nombre de personnes
attendues réel), des horaires du jour J clairs, un moodboard. Elle ne change pas son espace (déjà refait en décembre).

---

## 6. Personas et besoins

| Persona                                 | Profil                                                                                                    | Besoins principaux                                                                    | Modules clés                           |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- | -------------------------------------- |
| **Aïssatou, la mariée** (cliente)       | 29 ans, Île-de-France, mariage franco-sénégalais de 150 personnes, budget 15 000 €, 8 mois de préparation | Tenir le budget, trouver traiteur + DJ + tenues, gérer 2 familles d'invités, déléguer | Budget, Invités, Tâches, Collaboration |
| **Kofi, le fils organisateur** (client) | 35 ans, organise les 60 ans de sa mère, 80 invités, 2 mois, peu de temps                                  | Aller vite, checklist prête, ne rien oublier, partager avec ses sœurs                 | Checklist, Collaboration, Planning     |
| **Fatou, la témoin** (collaboratrice)   | Invitée par Aïssatou, n'a pas organisé l'événement                                                        | Voir et cocher ses tâches, consulter le planning, sans toucher au budget              | Collaboration (rôle restreint)         |
| **Mariam, l'invitée**                   | Reçoit un lien sur WhatsApp, n'a pas de compte                                                            | Répondre en 20 secondes, dire si elle vient avec ses enfants, son régime              | RSVP (page publique)                   |
| **Saveurs de Dakar** (prestataire)      | Traiteur, reçoit des demandes via Wenzee                                                                  | Connaître le vrai nombre de couverts, l'horaire d'arrivée, l'ambiance                 | Planning partagé, moodboard partagé    |
| **Mouss** (admin / porteur)             | Pilote le produit                                                                                         | Savoir si la V2 crée de l'usage récurrent                                             | KPIs (§ 16)                            |

---

## 7. Les six piliers fonctionnels

Chaque tableau indique l'état réel de chaque fonctionnalité et sa priorité. P0 = indispensable à la V2, P1 =
attendu pour une V2 complète, P2 = enrichissement, P3 = plus tard.

### 7.1 Pilier 1 : Cockpit événementiel

Chaque événement a son espace : une **vue d'ensemble** qui répond en un coup d'œil à « où j'en suis ? » et des
**modules** accessibles depuis une navigation stable.

| Fonctionnalité         | État | Priorité | Notes                                                                                                                            |
| ---------------------- | ---- | -------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Vue d'ensemble         | 🔧   | P0       | Existe (carte Budget, 3 prestataires, « À trouver », actions). À enrichir : progression, prochaines tâches, invités, activité    |
| Informations générales | ✅   | P0       | Type, nom, date, ville, CP, invités prévus, budget, prestations souhaitées, description ; modification par le parcours en étapes |
| Progression            | 🆕   | P0       | Calculée depuis les tâches et jalons réellement terminés (§ 11.4)                                                                |
| Budget                 | 🔧   | P0       | Onglet existant, enrichi par le pilier 2                                                                                         |
| Prestataires           | ✅   | P0       | Onglet existant (ajouter, demander les devis, retenir, retirer)                                                                  |
| Invités                | 🔍   | P1       | Pilier 3 (maquette prête)                                                                                                        |
| Tâches                 | 🆕   | P1       | Pilier 4 ; un aperçu « Prochaines tâches » arrive dès la phase 1 avec la checklist minimale (§ 9.2)                              |
| Planning               | 🆕   | P1       | Pilier 4                                                                                                                         |
| Documents              | 🆕   | P1       | Fichiers privés de l'événement (contrats, devis PDF reçus hors Wenzee, plans) ; bucket privé (§ 13.5)                            |
| Notes                  | 🆕   | P1       | Notes libres de l'événement (texte simple, pas d'éditeur riche au départ)                                                        |
| Activité récente       | 🆕   | P0       | Journal append-only écrit par le serveur (§ 12.6)                                                                                |

**Indicateurs de la vue d'ensemble** (tous calculés par des fonctions de `rules/`) : jours avant l'événement,
progression %, budget (anneau existant), prestataires retenus / réservés sur les familles souhaitées, invités
confirmés / attendus (phase 3), tâches en retard, prochaine échéance de paiement (phase 2).

### 7.2 Pilier 2 : Budget et devis

Les **quatre états financiers** sont au cœur du module et ne doivent jamais être confondus :

| État               | Définition                                                                                                  | Source                                                | Compté dans                                           |
| ------------------ | ----------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | ----------------------------------------------------- |
| **Devis reçu**     | Un prestataire a envoyé un devis (`Quote.status = sent`), pas encore accepté                                | Calculé (dernier devis de chaque demande liée)        | « Devis reçus » (information, pointillé sur la jauge) |
| **Devis accepté**  | Le client a accepté le devis : une `Booking` existe (règle n° 5)                                            | `Quote.status = accepted` + `Booking`                 | Engagé                                                |
| **Montant engagé** | Ce que le client s'est engagé à payer : devis acceptés + dépenses manuelles engagées, moins les annulations | `EventExpense` (statut `committed`)                   | Engagé, reste, dépassement                            |
| **Montant payé**   | Ce que le client **déclare** avoir versé (acompte, solde, autre)                                            | `EventPayment` (saisi par le client, hors plateforme) | Payé, reste à payer                                   |

Règle d'or : **un devis reçu ne constitue jamais une dépense.** Il n'apparaît que comme **estimation** (« si
j'accepte ce devis, j'arrive à 92 % »).

| Fonctionnalité                      | État | Priorité | Notes                                                                                                                                                               |
| ----------------------------------- | ---- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Budget prévisionnel global          | ✅   | P0       | `Event.budgetAmount`, privé (les prestataires voient la fourchette, décision n° 58)                                                                                 |
| Répartition par catégories (postes) | 🆕   | P0       | Postes par défaut = familles Wenzee + « Salle » + « Autre » (proposition n° 59), montant prévu facultatif par poste ; décision D7                                   |
| Devis reçus                         | ✅   | P0       | `pending` de `computeEventBudget`, ligne « Devis reçu » par prestataire                                                                                             |
| Comparaison des devis               | 🆕   | P0       | Par famille : prestataires de la même famille côte à côte (total, prix par personne, acompte, validité, lignes, note du prestataire, impact sur le budget du poste) |
| Devis acceptés                      | ✅   | P0       | Acceptation existante (adresse demandée) ; à relier à une dépense engagée (§ 11.3)                                                                                  |
| Dépenses engagées                   | 🟡   | P0       | Engagé calculé depuis les devis acceptés ; à étendre aux **dépenses manuelles** (salle, alliances, prestataire hors Wenzee)                                         |
| Dépenses payées                     | 🆕   | P0       | Paiements déclarés par le client (case « payé » / montant / date / moyen)                                                                                           |
| Acomptes et soldes                  | 🟡   | P0       | `Booking.depositAmount` existe (copié du devis) ; échéancier acompte + solde à générer, dates d'échéance modifiables                                                |
| Budget restant                      | ✅   | P0       | `remaining` ; à compléter par « reste à payer »                                                                                                                     |
| Alertes de dépassement              | 🟡   | P0       | Dépassement global affiché en rouge ; à ajouter : seuil 80 % (orange), dépassement par poste, alerte « ce devis ferait dépasser »                                   |

### 7.3 Pilier 3 : Gestion des invités

La maquette du 17/12/2026 (`/mnt/project-files/maquette-invites/`) couvre déjà les fonctionnalités marquées 🔍 : elle
sert de référence pour la phase 3, sans nouvelle conception.

| Fonctionnalité                      | État | Priorité | Notes                                                                                                                               |
| ----------------------------------- | ---- | -------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Ajout manuel                        | 🔍   | P1       | Maquette faite                                                                                                                      |
| Modification et suppression         | 🔍   | P1       | Maquette faite, actions groupées comprises                                                                                          |
| Import CSV                          | 🔍   | P1       | 4 étapes (fichier, colonnes devinées, vérification, rapport) ; lignes rejetées téléchargeables                                      |
| Détection des doublons              | 🔍   | P1       | Même e-mail ou téléphone = bloquant ; même prénom + nom = avertissement                                                             |
| Groupes d'invités                   | 🔍   | P1       | « Famille de la mariée », « Collègues »… ; un invité dans un groupe au plus (décision D11)                                          |
| Accompagnants                       | 🔍   | P1       | Nombre par invité (pas de fiche par accompagnant au départ)                                                                         |
| Enfants                             | 🔍   | P1       | Nombre par invité ; utile au traiteur                                                                                               |
| Restrictions alimentaires           | 🆕   | P1       | Liste fermée (végétarien, sans porc, halal, sans gluten, allergie…) + texte libre ; donnée sensible possible (§ 15.4)               |
| Notes privées                       | 🔍   | P1       | Visibles par l'organisateur et les collaborateurs autorisés seulement                                                               |
| Statuts RSVP                        | 🔍   | P1       | En attente / Confirmé / Décliné (décliné = nom barré)                                                                               |
| Invitations numériques              | 🆕   | P1       | Page d'invitation publique aux couleurs Wenzee ; envoi par **partage natif** (WhatsApp, SMS) d'abord, e-mail quand le lot 11 existe |
| Liens de confirmation personnalisés | 🆕   | P1       | Un lien commun par événement (note V2) **et** un lien personnel par invité (pré-rempli, pas de doublon) : décision D10              |
| Relances                            | 🆕   | P1       | Liste des « en attente » + message de relance prêt à partager ; e-mail automatique plus tard                                        |
| Export CSV                          | 🔍   | P1       | Prévu dans la PR 3 du plan Invités                                                                                                  |
| Plan de table interactif            | 🔍   | P3       | Plus tard (tables, glisser-déposer, contraintes) ; le modèle prévoit `tableId` facultatif                                           |

### 7.4 Pilier 4 : Organisation et planning

| Fonctionnalité                           | État | Priorité | Notes                                                                                                                                        |
| ---------------------------------------- | ---- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Checklist adaptée au type d'événement    | 🆕   | P1       | Modèles par type (`wedding`, `birthday`, `baptism`, `party`, `conference`, `other`), stockés dans le code (`@afro/common`) au départ (D12)   |
| Création automatique des tâches          | 🆕   | P1       | À la création de l'événement (ou à la demande pour un événement existant), modifiables librement                                             |
| Échéances calculées depuis la date       | 🆕   | P1       | Chaque modèle de tâche a un décalage (« J-180 », « J-30 ») ; recalcul proposé si la date change (sans écraser les dates modifiées à la main) |
| Attribution des tâches                   | 🆕   | P2       | Nécessite les collaborateurs (phase 5) ; en phase 4, champ « Qui » en texte libre                                                            |
| Suivi de progression                     | 🆕   | P1       | Barre « 7 / 12 faites », par période (« ce mois-ci », « en retard »)                                                                         |
| Notifications                            | 🆕   | P1       | Dans l'app d'abord (tâche en retard, échéance de paiement, réponse RSVP) ; e-mail selon les préférences existantes                           |
| Planning chronologique du jour J         | 🆕   | P1       | Créneaux horaires (heure de début, fin facultative, lieu, responsable, prestataire lié)                                                      |
| Horaires d'intervention des prestataires | 🆕   | P1       | Un créneau lié à un prestataire réservé ; partage au prestataire en lecture (D14)                                                            |
| Consignes logistiques                    | 🆕   | P1       | Texte par créneau ou par prestataire (accès, parking, contact sur place)                                                                     |

### 7.5 Pilier 5 : Collaboration et inspiration

| Fonctionnalité                            | État | Priorité | Notes                                                                                                                   |
| ----------------------------------------- | ---- | -------- | ----------------------------------------------------------------------------------------------------------------------- |
| Invitation de collaborateurs              | 🆕   | P2       | Par lien d'invitation à usage unique ou par e-mail ; le collaborateur a (ou crée) un compte **client** (D13)            |
| Rôles et permissions                      | 🆕   | P2       | `owner` (propriétaire), `editor` (co-organisateur), `contributor` (tâches et invités), `viewer` (lecture seule), § 15.2 |
| Accès en lecture seule                    | 🆕   | P2       | Rôle `viewer`                                                                                                           |
| Partage des tâches                        | 🆕   | P2       | Attribution à un collaborateur, filtre « Mes tâches »                                                                   |
| Moodboards                                | 🆕   | P2       | Un ou plusieurs tableaux par événement, grille en colonnes (réutilise `MasonryFeed` / `masonry.ts`)                     |
| Collections d'inspiration                 | 🆕   | P2       | Un moodboard peut ne pas être lié à un événement (collection personnelle) : décision D16                                |
| Ajout d'images personnelles               | 🆕   | P2       | Upload dans le bucket privé de l'événement, avec limites de taille et de nombre                                         |
| Enregistrer une inspiration depuis Wenzee | 🟡   | P2       | Les **favoris** (prestataires) existent ; à ajouter : « enregistrer cette photo » (photo de galerie d'un prestataire)   |
| Partage de moodboards aux prestataires    | 🆕   | P2       | Lien en lecture seule ou envoi dans la conversation (pièce jointe, schéma existant), D14                                |

### 7.6 Pilier 6 : Wenzee Assistant

L'assistant **lit les données réelles** de l'événement et **propose** ; il n'agit jamais sans confirmation explicite
du client. Il est construit en deux étages pour livrer de la valeur sans dépendre d'un modèle d'IA :

| Étage                              | Contenu                                                                                                                                                                                                                   | Technologie                                                                                                          | Priorité |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | -------- |
| **6a : recommandations calculées** | Catégories manquantes (`groupsToFind`, `missingGroups` existent déjà), budget par personne, devis le plus adapté au budget du poste, tâches de la semaine, échéances à venir, quantités indicatives (ratios par personne) | Fonctions pures de `rules/` (aucune nouvelle technologie)                                                            | P2       |
| **6b : assistant conversationnel** | Questions libres (« Mon budget est-il suffisant pour 100 personnes ? »), réponses qui citent les données, propositions d'actions à confirmer                                                                              | Edge Function qui appelle un fournisseur de modèle d'IA : **aucun n'est présent dans le dépôt**, choix à faire (D18) | P2 / P3  |

| Capacité                               | 6a (calcul)                           | 6b (conversation)                 |
| -------------------------------------- | ------------------------------------- | --------------------------------- |
| Conseiller sur le budget               | ✅ ratios, dépassements, % par poste  | ✅ explication en langage naturel |
| Identifier les catégories manquantes   | ✅ déjà partiellement (« À trouver ») | ✅                                |
| Analyser les devis                     | ✅ comparateur (pilier 2)             | ✅ résumé des différences         |
| Suggérer des tâches                    | ✅ modèles de checklist               | ✅                                |
| Anticiper les échéances                | ✅ tâches et paiements à venir        | ✅                                |
| Estimer nourriture et boissons         | ✅ ratios fixes documentés (D19)      | ✅                                |
| Répondre aux questions sur l'événement | —                                     | ✅                                |

Exemples de réponses attendues (6b), qui s'appuient sur des chiffres calculés par 6a :

- « Mon budget est-il suffisant pour 100 personnes ? » → budget, budget par personne, engagé, postes non couverts,
  fourchette de prix observée sur Wenzee pour les familles manquantes.
- « Quels prestataires me manquent ? » → familles souhaitées sans prestataire retenu ni réservé, avec un lien vers
  la recherche filtrée (`eventSearchUrl`).
- « Quel devis correspond le mieux à mon budget ? » → devis reçus de la famille, écart au budget du poste, sans
  jamais accepter à la place du client.
- « Quelles tâches dois-je terminer cette semaine ? » → tâches non faites dont l'échéance tombe dans 7 jours, et en
  retard.

---

## 8. Parcours utilisateur complet

### 8.1 Le fil de bout en bout

```mermaid
flowchart LR
    A[Créer l'événement<br/>parcours 5 étapes] --> B[Cockpit<br/>vue d'ensemble]
    B --> C[Checklist générée<br/>selon le type]
    B --> D[Trouver des prestataires<br/>recherche pour l'événement]
    D --> E[Demander les devis]
    E --> F[Comparer les devis<br/>par famille]
    F --> G[Accepter un devis]
    G --> H[Dépense engagée<br/>+ échéancier acompte / solde]
    H --> I[Déclarer les paiements]
    B --> J[Invités<br/>ajout, import CSV]
    J --> K[Invitations<br/>lien partagé]
    K --> L[RSVP des invités]
    L --> M[Personnes attendues<br/>traiteur informé]
    G --> N[Planning du jour J<br/>horaires prestataires]
    C --> O[Tâches cochées<br/>progression]
    N --> P[Jour J]
    M --> P
    O --> P
    P --> Q[Après : avis, budget final]
```

### 8.2 Exemple : Aïssatou prépare son mariage (8 mois)

| Quand | Ce qu'elle fait                                                             | Module                  | Ce que Wenzee fait automatiquement                                                                          |
| ----- | --------------------------------------------------------------------------- | ----------------------- | ----------------------------------------------------------------------------------------------------------- |
| J-240 | Crée « Mariage d'Aïssatou et Moussa », 150 invités, 15 000 €, 7 prestations | Création (existant)     | Génère 28 tâches de la checklist « Mariage » avec leurs échéances ; postes de budget par défaut             |
| J-235 | Répartit le budget : Traiteur 6 000 €, Salle 3 000 €, Musique 1 200 €…      | Budget                  | Signale « 1 300 € non répartis »                                                                            |
| J-230 | Ajoute 3 traiteurs depuis la recherche, demande les devis                   | Prestataires (existant) | Tâche « Demander des devis traiteur » cochée seule ; activité « 3 demandes envoyées »                       |
| J-220 | Reçoit 2 devis, les compare                                                 | Budget → comparateur    | Montre l'impact de chaque devis sur le poste Traiteur (pointillé)                                           |
| J-215 | Accepte le devis de Saveurs de Dakar (5 800 €, acompte 30 %)                | Devis (existant)        | Crée la dépense engagée 5 800 € et l'échéancier : acompte 1 740 € (à J-215), solde 4 060 € (date à choisir) |
| J-214 | Déclare l'acompte payé par virement                                         | Budget                  | Payé : 1 740 € ; « reste à payer » mis à jour                                                               |
| J-200 | Invite sa sœur Fatou comme co-organisatrice                                 | Collaboration (P2)      | Fatou voit le cockpit, pas le budget si son rôle ne le permet pas                                           |
| J-120 | Importe 140 invités depuis un CSV                                           | Invités                 | 6 doublons détectés, 2 lignes rejetées (téléphone invalide)                                                 |
| J-90  | Partage le lien d'invitation dans le groupe WhatsApp                        | Invitations             | 96 réponses en 10 jours ; notification à chaque réponse                                                     |
| J-30  | Relance les 22 « en attente »                                               | Invités                 | Message prêt à partager                                                                                     |
| J-14  | Construit le planning du jour J (traiteur 15 h, DJ 19 h…)                   | Planning                | Partage aux prestataires concernés (lecture seule)                                                          |
| J-7   | Demande à l'assistant « Quelles tâches dois-je finir cette semaine ? »      | Assistant               | 4 tâches, 1 solde à verser                                                                                  |
| J+1   | Laisse des avis                                                             | Avis (existant)         | Budget final figé dans la carte « Passé » (existant)                                                        |

### 8.3 Exemple : Mariam répond à l'invitation (sans compte)

```mermaid
sequenceDiagram
    actor Mariam as Mariam (invitée, sans compte)
    participant Page as Page /invitation/:code
    participant RPC as Fonction SQL respond_to_invitation
    participant DB as Table event_guests
    participant Org as Aïssatou (organisatrice)
    Mariam->>Page: Ouvre le lien reçu sur WhatsApp
    Page->>RPC: Lit l'invitation (nom, date, ville, mot)
    Page-->>Mariam: Formulaire (nom, oui / non, accompagnants, enfants, régime, commentaire)
    Mariam->>RPC: Répond « Oui, avec 2 enfants »
    RPC->>DB: Crée ou met à jour l'invité (doublon vérifié)
    RPC-->>Page: Jeton de réponse (pour changer d'avis)
    RPC->>Org: Notification « Mariam a confirmé (+2 enfants) »
```

---

## 9. Roadmap détaillée

### 9.1 Prérequis (avant la phase 1)

Ces chantiers ne sont **pas** des fonctionnalités V2, mais la V2 s'appuie dessus. Ils sont en partie déjà prévus.

| #   | Prérequis                                                                                                               | Pourquoi                                                                   | État au 17/12/2026                                                |
| --- | ----------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| P-1 | Finir la bascule de `dev` puis de la prod sur Supabase (réglages Auth et Vercel listés dans `questions-ouvertes.md`)    | Les données V2 sont personnelles (invités) et doivent persister            | Base staging remplie ; réglages Mouss en attente                  |
| P-2 | App mobile : comptes séparés (PR C), puis reports M-11 (création 5 étapes), M-12 (Mon événement), M-16 (Mes événements) | Le cockpit V2 de l'app part de cet écran                                   | Non commencé (décision D2)                                        |
| P-3 | Finir la refonte du back-office admin (en cours)                                                                        | Mouss a mis les invités en pause jusque-là ; les KPIs vivront dans l'admin | En cours (#192 à #195)                                            |
| P-4 | Maquette V2 du cockpit (lot V2-0 de la note du 06/12, question n° 49)                                                   | Règle de Mouss : pas d'écran sans maquette validée                         | Maquettes partielles : « Mon événement » (10/12), Invités (17/12) |

### 9.2 Vue d'ensemble des phases

| Phase | Nom                          | Priorité | Complexité            | Lots (PR) estimés | Dépend de             |
| ----- | ---------------------------- | -------- | --------------------- | ----------------- | --------------------- |
| 1     | Cockpit événementiel         | P0       | Moyenne               | 7 à 9             | P-1, P-4              |
| 2     | Budget et devis              | P0       | Élevée                | 8 à 10            | Phase 1               |
| 3     | Invités et invitations       | P1       | Élevée                | 8 à 10            | Phase 1 (socle) ; P-3 |
| 4     | Organisation                 | P1       | Moyenne               | 6 à 8             | Phase 1 (tâches)      |
| 5     | Collaboration et inspiration | P2       | Élevée                | 8 à 10            | Phases 1 à 4          |
| 6     | Assistant intelligent        | P2       | 6a moyenne, 6b élevée | 4 à 7             | Phases 1 à 4          |

Les phases 3 et 4 peuvent avancer **en parallèle** une fois le socle de la phase 1 fusionné (elles ne touchent pas
les mêmes tables). La phase 6a peut commencer dès que les phases 2 et 4 sont livrées.

```mermaid
flowchart TD
    P[Prérequis P-1 à P-4] --> F1[Phase 1<br/>Cockpit · P0]
    F1 --> F2[Phase 2<br/>Budget et devis · P0]
    F1 --> F3[Phase 3<br/>Invités · P1]
    F1 --> F4[Phase 4<br/>Organisation · P1]
    F2 --> F6a[Phase 6a<br/>Recommandations calculées · P2]
    F4 --> F6a
    F2 --> F5[Phase 5<br/>Collaboration et inspiration · P2]
    F3 --> F5
    F4 --> F5
    F6a --> F6b[Phase 6b<br/>Assistant conversationnel · P2/P3]
    F5 --> F6b
```

### 9.3 Phase 1 : Cockpit événementiel (P0)

| Rubrique                     | Contenu                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Objectif**                 | Transformer « Mon événement » en cockpit : une vue d'ensemble avec indicateurs et progression, une navigation stable vers tous les modules, et l'historique d'activité. Poser le **socle technique** commun à toutes les phases.                                                                                                                                                                                                                    |
| **Valeur utilisateur**       | Le client sait en 5 secondes où il en est et ce qu'il doit faire ensuite.                                                                                                                                                                                                                                                                                                                                                                           |
| **Fonctionnalités**          | Navigation du cockpit (ordinateur : menu de l'événement ; téléphone : onglets défilants + « Plus »), vue d'ensemble enrichie (compte à rebours, progression, budget, prestataires par famille, prochaines tâches, activité), historique d'activité, checklist minimale (tâches manuelles : ajouter, cocher, supprimer) qui alimente la progression, notes de l'événement, emplacements « Bientôt » pour les modules à venir (sans fausses données). |
| **Socle technique**          | Fonction SQL `event_role(event_id)` et politiques RLS associées ; table `event_activity` + fonction `log_event_activity` ; table `notifications` (vide côté écrans en phase 1) ; règle `computeEventProgress` ; bucket privé `event-files` (utilisé en phase 1 par aucun écran, ou par « Documents » si D6 le décide).                                                                                                                              |
| **User stories**             | US-1.1 à US-1.6 (§ 10.1)                                                                                                                                                                                                                                                                                                                                                                                                                            |
| **Critères d'acceptation**   | Voir § 10.1 ; notamment : progression identique site / app / faux serveur / Supabase (test de contrat) ; activité jamais modifiable par un client (pgTAP).                                                                                                                                                                                                                                                                                          |
| **Dépendances**              | P-1 (données réelles), P-4 (maquette cockpit validée) ; aucune dépendance aux autres phases.                                                                                                                                                                                                                                                                                                                                                        |
| **Complexité**               | Moyenne : peu de nouvelles données, beaucoup de réorganisation d'écran.                                                                                                                                                                                                                                                                                                                                                                             |
| **Risques**                  | Casser les liens existants (`?onglet=budget                                                                                                                                                                                                                                                                                                                                                                                                         | prestataires`, tests Playwright `events*.spec.ts`) ; surcharger la vue d'ensemble ; progression jugée « fausse » si mal définie. |
| **Priorité**                 | P0                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| **Conditions de validation** | Maquette validée par Mouss ; les 3 onglets actuels inchangés fonctionnellement ; Playwright 390 × 844 et 1280 × 800 ; temps de chargement de la vue d'ensemble < 1,5 s sur la base staging (une seule requête agrégée) ; démo réalisée par Mouss sur l'événement « Mariage d'Aïssatou » du seed.                                                                                                                                                    |

Découpage proposé (une PR chacun) :

| Lot | Contenu                                                                                                                                     |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| 1.0 | Maquette du cockpit (ordinateur + téléphone), hors dépôt, comme les maquettes de l'espace pro                                               |
| 1.1 | Socle accès : `event_role`, refonte des politiques `events` / `event_providers` sur cette fonction (sans changement de comportement), pgTAP |
| 1.2 | Socle activité : `event_activity`, écriture par les RPC existantes (création, ajout, demande, retenu, devis accepté)                        |
| 1.3 | Tâches minimales + `computeEventProgress` (schéma, mock, Supabase, contrat)                                                                 |
| 1.4 | Navigation du cockpit (site ordinateur)                                                                                                     |
| 1.5 | Vue d'ensemble enrichie + activité (site ordinateur)                                                                                        |
| 1.6 | Version téléphone du site                                                                                                                   |
| 1.7 | Notes de l'événement                                                                                                                        |
| 1.8 | Report dans l'app mobile (selon D2)                                                                                                         |

### 9.4 Phase 2 : Budget et devis (P0)

| Rubrique                     | Contenu                                                                                                                                                                                                                                                                                                                                                                                                     |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Objectif**                 | Un vrai gestionnaire financier de l'événement qui distingue reçu / accepté / engagé / payé.                                                                                                                                                                                                                                                                                                                 |
| **Valeur utilisateur**       | Le client sait à tout moment combien il a engagé, payé, ce qu'il reste à payer et quand, et s'il dépasse, poste par poste.                                                                                                                                                                                                                                                                                  |
| **Fonctionnalités**          | Postes de budget (par défaut + personnalisés, montant prévu) ; dépenses manuelles ; dépense engagée créée automatiquement à l'acceptation d'un devis lié à l'événement ; échéancier acompte / solde ; paiements déclarés ; comparateur de devis par famille ; alertes (80 %, dépassement global, dépassement par poste, échéance proche ou dépassée) ; rattacher une demande existante à un événement (D5). |
| **User stories**             | US-2.1 à US-2.8 (§ 10.2)                                                                                                                                                                                                                                                                                                                                                                                    |
| **Critères d'acceptation**   | Voir § 10.2 ; notamment : un devis `sent` n'augmente jamais `committed` (test de contrat) ; l'annulation d'une réservation passe la dépense en `cancelled` et la sort de l'engagé.                                                                                                                                                                                                                          |
| **Dépendances**              | Phase 1 (socle accès, activité). Réutilise `computeEventBudget`, `BudgetRing`, `accept_quote`, `cancel_booking`.                                                                                                                                                                                                                                                                                            |
| **Complexité**               | Élevée : logique financière, synchronisation avec la chaîne devis / réservation, cas d'annulation et de nouvelle version de devis.                                                                                                                                                                                                                                                                          |
| **Risques**                  | Double comptage (devis accepté + dépense manuelle identique) ; incohérence si une réservation est annulée ; arrondis (tout en centimes entiers) ; confusion « payé » = vrai paiement (rappeler « déclaré par toi »).                                                                                                                                                                                        |
| **Priorité**                 | P0                                                                                                                                                                                                                                                                                                                                                                                                          |
| **Conditions de validation** | Jeu de scénarios chiffrés (tableau de § 10.2) vérifié par des tests unitaires de `rules/` ET des tests de contrat mock + Supabase ; aucune différence de centime entre site, app et SQL ; recette manuelle de Mouss sur 3 événements de démo.                                                                                                                                                               |

Découpage proposé :

| Lot | Contenu                                                                                                                                  |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| 2.1 | Modèle : `EventBudgetCategory`, `EventExpense`, `EventPayment`, règles `summarizeEventFinances` (common, mock, Supabase, contrat, pgTAP) |
| 2.2 | Dépense engagée automatique à l'acceptation (extension de `accept_quote`) et à l'annulation (`cancel_booking`)                           |
| 2.3 | Onglet Budget : postes, jauges par poste, dépenses (site ordinateur)                                                                     |
| 2.4 | Dépenses manuelles et paiements déclarés (site ordinateur)                                                                               |
| 2.5 | Comparateur de devis (site ordinateur)                                                                                                   |
| 2.6 | Alertes de budget (vue d'ensemble + onglet) et notifications in-app                                                                      |
| 2.7 | Rattacher une demande existante à un événement (D5)                                                                                      |
| 2.8 | Version téléphone du site                                                                                                                |
| 2.9 | Report dans l'app mobile (selon D2)                                                                                                      |

### 9.5 Phase 3 : Invités et invitations (P1)

| Rubrique                     | Contenu                                                                                                                                                                                                                                                                                |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Objectif**                 | Gérer la liste d'invités et les réponses (RSVP), avec des invitations partageables sans compte.                                                                                                                                                                                        |
| **Valeur utilisateur**       | Le client sait qui vient, avec combien d'accompagnants et d'enfants, et ce qu'ils mangent ; il partage un lien au lieu de compter à la main.                                                                                                                                           |
| **Fonctionnalités**          | Plan en 5 PR de la maquette Invités (CRUD, recherche, filtres, tri, actions groupées, export, import CSV, téléphone), puis groupes, restrictions alimentaires, page d'invitation publique, lien commun + liens personnels, RSVP sans compte, relances, notifications à l'organisateur. |
| **User stories**             | US-3.1 à US-3.9 (§ 10.3)                                                                                                                                                                                                                                                               |
| **Critères d'acceptation**   | Voir § 10.3 ; notamment : la page d'invitation ne révèle ni la liste, ni le budget, ni les prestataires (test Playwright) ; un invité sans compte ne peut lire que sa propre réponse (pgTAP).                                                                                          |
| **Dépendances**              | Phase 1 (socle accès, notifications) ; P-3 (feu vert de Mouss après la refonte admin) ; questions n° 50, 51, 53, 54.                                                                                                                                                                   |
| **Complexité**               | Élevée : import CSV, doublons, page publique et anti-abus.                                                                                                                                                                                                                             |
| **Risques**                  | RGPD (données de tiers, régimes alimentaires) ; abus de la page publique (spam de réponses) ; doublons entre lien commun et liens personnels.                                                                                                                                          |
| **Priorité**                 | P1                                                                                                                                                                                                                                                                                     |
| **Conditions de validation** | Import d'un CSV de 500 lignes en moins de 5 s avec rapport exact ; RSVP de bout en bout sur un vrai téléphone (lien WhatsApp) ; limitation de débit vérifiée ; mention RGPD relue.                                                                                                     |

Découpage proposé : les 5 PR déjà prévues (`maquette-invites/README.md`) **3.1 à 3.5**, puis **3.6** groupes +
restrictions alimentaires, **3.7** page d'invitation publique + RSVP (lien commun), **3.8** liens personnels +
relances, **3.9** notifications RSVP, **3.10** report app mobile.

### 9.6 Phase 4 : Organisation (P1)

| Rubrique                     | Contenu                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Objectif**                 | Une checklist intelligente et un planning du jour J partagé avec les prestataires.                                                                                                                                                                                                                                                                                                                                             |
| **Valeur utilisateur**       | Le client n'oublie rien, sait quoi faire cette semaine, et tout le monde a le même horaire le jour J.                                                                                                                                                                                                                                                                                                                          |
| **Fonctionnalités**          | Modèles de checklist par type ; génération automatique ; échéances relatives à la date ; tâches automatiques cochées par des faits (prestataire réservé, budget renseigné, invitations envoyées) ; filtres (à faire, en retard, faites) ; planning du jour J (créneaux, prestataire lié, lieu, consignes) ; partage du planning à chaque prestataire réservé (sa partie) ; notifications d'échéance (tâche de nuit `pg_cron`). |
| **User stories**             | US-4.1 à US-4.7 (§ 10.4)                                                                                                                                                                                                                                                                                                                                                                                                       |
| **Critères d'acceptation**   | Voir § 10.4 ; notamment : changer la date de l'événement propose de décaler les échéances non modifiées à la main ; un prestataire ne voit que les créneaux qui le concernent.                                                                                                                                                                                                                                                 |
| **Dépendances**              | Phase 1 (tâches minimales, notifications) ; question n° 52.                                                                                                                                                                                                                                                                                                                                                                    |
| **Complexité**               | Moyenne.                                                                                                                                                                                                                                                                                                                                                                                                                       |
| **Risques**                  | Modèles de checklist mal adaptés aux usages afro (cérémonies traditionnelles, dot, henné…) : faire relire par Mouss ; trop de notifications.                                                                                                                                                                                                                                                                                   |
| **Priorité**                 | P1                                                                                                                                                                                                                                                                                                                                                                                                                             |
| **Conditions de validation** | Modèles relus par Mouss ; recette sur un mariage et un anniversaire ; aucune notification en double (idempotence de la tâche de nuit, test pgTAP).                                                                                                                                                                                                                                                                             |

Découpage proposé : **4.1** modèles de checklist + génération ; **4.2** échéances relatives et recalcul ; **4.3**
tâches automatiques ; **4.4** planning du jour J (site) ; **4.5** partage du planning aux prestataires ; **4.6**
notifications d'échéance ; **4.7** téléphone ; **4.8** app mobile.

### 9.7 Phase 5 : Collaboration et inspiration (P2)

| Rubrique                     | Contenu                                                                                                                                                                                                                         |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Objectif**                 | Organiser à plusieurs et réunir ses idées en images.                                                                                                                                                                            |
| **Valeur utilisateur**       | Le client délègue sans tout partager ; il montre aux prestataires ce qu'il veut.                                                                                                                                                |
| **Fonctionnalités**          | Membres de l'événement et rôles ; invitation par lien / e-mail ; lecture seule ; attribution des tâches ; moodboards (images Wenzee enregistrées, images personnelles) ; collections ; partage d'un moodboard à un prestataire. |
| **User stories**             | US-5.1 à US-5.7 (§ 10.5)                                                                                                                                                                                                        |
| **Critères d'acceptation**   | Voir § 10.5 ; notamment : chaque table de l'événement est testée en pgTAP pour les 4 rôles + un inconnu.                                                                                                                        |
| **Dépendances**              | Phases 1 à 4 (les permissions s'appliquent à tous les modules) ; décisions D13 à D17.                                                                                                                                           |
| **Complexité**               | Élevée : la sécurité devient multi-utilisateur sur toutes les tables.                                                                                                                                                           |
| **Risques**                  | Fuite de données entre collaborateurs (budget privé) ; conflit avec la décision « comptes séparés » ; coûts de stockage des images.                                                                                             |
| **Priorité**                 | P2                                                                                                                                                                                                                              |
| **Conditions de validation** | Matrice des permissions (§ 15.2) intégralement couverte par pgTAP ; audit de sécurité (`/security-review`) avant fusion ; quotas de stockage vérifiés.                                                                          |

Découpage proposé : **5.1** membres + rôles (modèle, RLS, pgTAP) ; **5.2** invitation et acceptation ; **5.3**
écrans « Équipe » ; **5.4** attribution des tâches ; **5.5** moodboards (modèle + Storage) ; **5.6** enregistrer
depuis Wenzee ; **5.7** partage aux prestataires ; **5.8** téléphone ; **5.9** app mobile.

### 9.8 Phase 6 : Assistant intelligent (P2)

| Rubrique                     | Contenu                                                                                                                                                                                                                                                                                                     |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Objectif**                 | Conseiller le client à partir de ses données réelles, sans jamais agir à sa place.                                                                                                                                                                                                                          |
| **Valeur utilisateur**       | Une expertise d'organisateur professionnel, disponible à tout moment.                                                                                                                                                                                                                                       |
| **Fonctionnalités**          | 6a : cartes de recommandations calculées dans la vue d'ensemble (budget par personne, familles manquantes, meilleur devis pour le poste, tâches de la semaine, paiements à venir, quantités indicatives). 6b : conversation, réponses sourcées, actions proposées en brouillon avec bouton de confirmation. |
| **User stories**             | US-6.1 à US-6.6 (§ 10.6)                                                                                                                                                                                                                                                                                    |
| **Critères d'acceptation**   | Voir § 10.6 ; notamment : aucune écriture sans clic explicite du client ; chaque chiffre cité vient d'une fonction de `rules/`.                                                                                                                                                                             |
| **Dépendances**              | Phases 2 et 4 (données) ; 6b : choix d'un fournisseur d'IA, Edge Functions (D18), budget de fonctionnement.                                                                                                                                                                                                 |
| **Complexité**               | 6a moyenne ; 6b élevée (coût, qualité, sécurité des données envoyées).                                                                                                                                                                                                                                      |
| **Risques**                  | Réponses fausses (hallucinations) ; envoi de données personnelles d'invités à un tiers ; coût par conversation ; dépendance à un fournisseur.                                                                                                                                                               |
| **Priorité**                 | P2 (6a), P2 / P3 (6b)                                                                                                                                                                                                                                                                                       |
| **Conditions de validation** | 6a : tests unitaires de chaque recommandation. 6b : jeu de 30 questions de référence avec réponses attendues, taux de réponses correctes ≥ 90 % sur les chiffres ; aucune donnée d'invité envoyée au modèle (filtrage testé) ; plafond de coût mensuel fixé par Mouss.                                      |

Découpage proposé : **6.1** recommandations calculées (rules + cartes) ; **6.2** quantités indicatives ; **6.3**
étude et choix du fournisseur d'IA (document, pas de code) ; **6.4** Edge Function + conversation (site) ; **6.5**
actions proposées à confirmer ; **6.6** app mobile.

---

## 10. User stories et critères d'acceptation

Format : « En tant que … je veux … afin de … ». Les critères sont **testables** : chacun doit correspondre à au
moins un test (unitaire, fonctionnel, contrat, pgTAP ou Playwright).

### 10.1 Phase 1 : Cockpit

| ID     | User story                                                                                  | Critères d'acceptation                                                                                                                                                                                                                                     |
| ------ | ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| US-1.1 | En tant que client, je veux une vue d'ensemble de mon événement afin de savoir où j'en suis | Affiche : jours restants (« dans N jours », « aujourd'hui », « passé »), progression %, anneau budget, prestataires retenus / réservés par famille souhaitée, 3 prochaines tâches, 5 dernières activités. Chaque bloc vide a un état vide avec une action. |
| US-1.2 | En tant que client, je veux naviguer entre les modules de mon événement sans me perdre      | Le module ouvert est dans l'adresse (`?onglet=`) ; les anciens liens `?onglet=budget` et `?onglet=prestataires` marchent toujours ; retour navigateur = module précédent ; modules non livrés absents (pas de lien mort).                                  |
| US-1.3 | En tant que client, je veux voir ma progression calculée sur ce qui est vraiment fait       | `computeEventProgress` : 0 % sans tâche faite, 100 % si toutes faites ; une tâche ignorée ne compte pas ; mêmes chiffres site / app / mock / Supabase (contrat).                                                                                           |
| US-1.4 | En tant que client, je veux ajouter, cocher et supprimer des tâches simples                 | Libellé 1 à 120 caractères, échéance facultative ; cocher met à jour la progression sans recharger ; suppression avec « Annuler » (toast).                                                                                                                 |
| US-1.5 | En tant que client, je veux voir l'activité récente de mon événement                        | Chaque action importante (création, ajout ou retrait d'un prestataire, demande envoyée, devis reçu, devis accepté, tâche faite) crée une ligne datée ; impossible à modifier ou supprimer par un client (pgTAP).                                           |
| US-1.6 | En tant que client, je veux prendre des notes sur mon événement                             | Texte jusqu'à 5 000 caractères, enregistrement explicite, avertissement si je quitte avec des modifications non enregistrées.                                                                                                                              |

### 10.2 Phase 2 : Budget et devis

| ID     | User story                                                                                   | Critères d'acceptation                                                                                                                                                                                                                 |
| ------ | -------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| US-2.1 | En tant que client, je veux répartir mon budget par poste afin de piloter chaque dépense     | Postes par défaut créés à la première ouverture ; ajout, renommage, suppression d'un poste vide ; « Non réparti » = budget − somme des montants prévus (peut être négatif, alors affiché en alerte).                                   |
| US-2.2 | En tant que client, je veux qu'un devis accepté devienne automatiquement une dépense engagée | Accepter un devis d'une demande liée à l'événement crée **une** dépense `committed` du montant de la réservation, dans le poste de la famille du prestataire ; ré-accepter est impossible (règle n° 5).                                |
| US-2.3 | En tant que client, je veux voir les devis reçus sans qu'ils comptent dans mes dépenses      | Un devis `sent` apparaît en « Devis reçus » et en pointillé sur la jauge ; `committed` inchangé.                                                                                                                                       |
| US-2.4 | En tant que client, je veux ajouter une dépense hors Wenzee                                  | Libellé, poste, montant (centimes, > 0), statut engagé ; modifiable et supprimable ; les dépenses issues d'un devis ne sont pas modifiables (montant figé, comme la réservation).                                                      |
| US-2.5 | En tant que client, je veux suivre l'acompte et le solde de chaque prestataire               | Échéancier généré : acompte = `Booking.depositAmount`, solde = total − acompte ; dates modifiables ; « payé » déclaré avec date et moyen ; reste à payer = somme, pour chaque dépense non annulée, de son montant moins ses paiements. |
| US-2.6 | En tant que client, je veux comparer les devis d'une même famille                            | Colonnes : prestataire, note, total, prix par personne (si invités renseignés), acompte, validité, nombre de lignes, impact sur le poste ; devis expirés grisés ; bouton « Voir le devis » (écran existant).                           |
| US-2.7 | En tant que client, je veux être alerté quand je risque de dépasser                          | Orange à 80 % de l'engagé sur le budget, rouge au-delà de 100 % ; alerte par poste ; message « Accepter ce devis porterait le poste Traiteur à 112 % » avant acceptation.                                                              |
| US-2.8 | En tant que client, je veux rattacher à mon événement une demande envoyée depuis une fiche   | Proposé quand la date et la ville de la demande correspondent à un événement ; une demande ne peut appartenir qu'à un événement.                                                                                                       |

**Scénarios chiffrés de référence** (à transformer en tests), budget 15 000 € :

| #   | Situation                                                       | Engagé   | Devis reçus | Payé    | Reste (budget) | Reste à payer | Alerte        |
| --- | --------------------------------------------------------------- | -------- | ----------- | ------- | -------------- | ------------- | ------------- |
| 1   | Événement créé, rien d'autre                                    | 0 €      | 0 €         | 0 €     | 15 000 €       | 0 €           | —             |
| 2   | Deux devis traiteur reçus : 5 800 € et 6 400 €                  | 0 €      | 12 200 €    | 0 €     | 15 000 €       | 0 €           | —             |
| 3   | Devis à 5 800 € accepté (acompte 30 %) ; l'autre reste « reçu » | 5 800 €  | 6 400 €     | 0 €     | 9 200 €        | 5 800 €       | —             |
| 4   | Acompte de 1 740 € déclaré payé                                 | 5 800 €  | 6 400 €     | 1 740 € | 9 200 €        | 4 060 €       | —             |
| 5   | Salle 3 000 € + DJ 1 200 € + tenues 2 500 € (manuels, engagés)  | 12 500 € | 6 400 €     | 1 740 € | 2 500 €        | 10 760 €      | Orange (83 %) |
| 6   | Réservation du traiteur annulée                                 | 6 700 €  | 6 400 €     | 1 740 € | 8 300 €        | 6 700 €       | —             |
| 7   | Retour à la situation 5, puis photographe 3 000 € accepté       | 15 500 € | 6 400 €     | 1 740 € | −500 €         | 13 760 €      | Rouge (103 %) |

Note sur le scénario 6 : l'acompte déjà versé reste « payé » (il a réellement été versé) ; le remboursement
éventuel (règle n° 9) est affiché, et le client peut déclarer un remboursement (paiement négatif) : décision D8.
Le reste à payer passe à 6 700 € (les autres dépenses), car l'acompte versé au traiteur ne paie pas la salle.

### 10.3 Phase 3 : Invités et invitations

| ID     | User story                                                             | Critères d'acceptation                                                                                                                                                                  |
| ------ | ---------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| US-3.1 | En tant que client, je veux ajouter, modifier et supprimer des invités | Prénom obligatoire ; e-mail et téléphone facultatifs et validés ; doublon e-mail / téléphone refusé (409), homonyme = avertissement ; suppression avec « Annuler ».                     |
| US-3.2 | En tant que client, je veux importer mes invités depuis un fichier CSV | UTF-8 et séparateurs `,` / `;` ; colonnes devinées et modifiables ; rapport « N importés, N doublons, N erreurs » ; lignes rejetées téléchargeables ; 2 000 lignes max par import (D9). |
| US-3.3 | En tant que client, je veux regrouper mes invités                      | Créer, renommer, supprimer un groupe (les invités restent, sans groupe) ; filtre par groupe ; compteur par groupe.                                                                      |
| US-3.4 | En tant que client, je veux connaître le nombre de personnes attendues | Attendus = confirmés + leurs accompagnants + leurs enfants ; « +N possibles » pour les en attente ; distinct des invités prévus (`guestCount`) et des invités enregistrés.              |
| US-3.5 | En tant que client, je veux connaître les restrictions alimentaires    | Récapitulatif par restriction pour les confirmés ; export pour le traiteur (sans coordonnées).                                                                                          |
| US-3.6 | En tant que client, je veux partager un lien d'invitation              | Lien avec code aléatoire long ; désactivable et régénérable ; partage natif / copier ; page publique sans liste, budget ni prestataires.                                                |
| US-3.7 | En tant qu'invité sans compte, je veux répondre en quelques secondes   | Oui / Non, accompagnants, enfants, restrictions, commentaire (280 caractères) ; changer d'avis jusqu'à la veille (jeton) ; plus de réponse après la date ; limité en débit.             |
| US-3.8 | En tant que client, je veux relancer les invités qui n'ont pas répondu | Liste des « en attente » ; message prêt à partager ; date de la dernière relance enregistrée.                                                                                           |
| US-3.9 | En tant que client, je veux exporter ma liste                          | CSV UTF-8 avec BOM (Excel), colonnes stables, filtres appliqués.                                                                                                                        |

### 10.4 Phase 4 : Organisation

| ID     | User story                                                                        | Critères d'acceptation                                                                                                                                                             |
| ------ | --------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| US-4.1 | En tant que client, je veux une checklist prête selon mon type d'événement        | Générée à la création (ou proposée pour un événement existant) ; tâches modifiables, supprimables ; pas de doublon si on la regénère.                                              |
| US-4.2 | En tant que client, je veux des échéances calculées depuis la date de l'événement | Échéance = date − décalage ; une échéance déjà passée à la création est placée « dès que possible » ; changer la date propose de recalculer les échéances non modifiées à la main. |
| US-4.3 | En tant que client, je veux que certaines tâches se cochent seules                | « Trouver un traiteur » cochée quand un prestataire de la famille est réservé ; décochée si la réservation est annulée ; je peux cocher moi-même une tâche automatique.            |
| US-4.4 | En tant que client, je veux voir ce que je dois faire cette semaine               | Filtres « En retard », « Cette semaine », « Plus tard », « Faites » ; compteurs exacts (fuseau Paris, `todayInParis`).                                                             |
| US-4.5 | En tant que client, je veux construire le planning du jour J                      | Créneaux triés par heure ; heure de fin facultative ; chevauchements autorisés mais signalés ; prestataire lié choisi parmi les réservés.                                          |
| US-4.6 | En tant que prestataire réservé, je veux voir mes horaires et consignes           | Visible dans le détail de la réservation de l'espace pro ; seulement mes créneaux ; lecture seule.                                                                                 |
| US-4.7 | En tant que client, je veux être prévenu des échéances                            | Notification in-app à J-7 et le jour de l'échéance ; e-mail si activé dans mes préférences (quand le lot 11 existe) ; jamais deux fois la même.                                    |

### 10.5 Phase 5 : Collaboration et inspiration

| ID     | User story                                                                                 | Critères d'acceptation                                                                                                                            |
| ------ | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| US-5.1 | En tant que propriétaire, je veux inviter un co-organisateur                               | Invitation à usage unique, expire après 7 jours ; le rôle est choisi à l'invitation ; le propriétaire peut retirer un membre à tout moment.       |
| US-5.2 | En tant que membre en lecture seule, je veux consulter sans risque de modifier             | Aucun bouton d'écriture affiché ; toute écriture refusée par le serveur (pgTAP).                                                                  |
| US-5.3 | En tant que propriétaire, je veux cacher le budget à certains membres                      | Le rôle `contributor` ne lit ni budget, ni dépenses, ni paiements (pgTAP).                                                                        |
| US-5.4 | En tant que membre, je veux voir les tâches qui me sont attribuées                         | Filtre « Mes tâches » ; notification à l'attribution.                                                                                             |
| US-5.5 | En tant que client, je veux créer un moodboard et y enregistrer des photos de prestataires | « Enregistrer » sur une photo de galerie ; la photo reste liée au prestataire (lien vers sa fiche) ; retirée si le prestataire supprime la photo. |
| US-5.6 | En tant que client, je veux ajouter mes propres images                                     | JPEG / PNG / WebP, 10 Mo max, 200 images par événement (D17) ; stockées en privé.                                                                 |
| US-5.7 | En tant que client, je veux partager un moodboard avec un prestataire                      | Partage en lecture seule depuis la conversation ; révocable ; le prestataire ne voit que ce moodboard.                                            |

### 10.6 Phase 6 : Assistant

| ID     | User story                                                                               | Critères d'acceptation                                                                                                           |
| ------ | ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| US-6.1 | En tant que client, je veux savoir si mon budget est suffisant pour mon nombre d'invités | Budget par personne + comparaison aux prix « à partir de » des familles souhaitées dans ma ville ; hypothèses affichées.         |
| US-6.2 | En tant que client, je veux savoir quels prestataires me manquent                        | Familles souhaitées sans prestataire réservé ou retenu, avec lien vers la recherche filtrée.                                     |
| US-6.3 | En tant que client, je veux savoir quel devis correspond le mieux à mon budget           | Classement explicable (écart au poste, acompte, validité, note) ; aucun devis accepté automatiquement.                           |
| US-6.4 | En tant que client, je veux savoir quelles tâches finir cette semaine                    | Même liste que le filtre « Cette semaine » + paiements dus.                                                                      |
| US-6.5 | En tant que client, je veux une estimation des quantités                                 | Ratios documentés (D19), toujours présentés comme indicatifs ; basés sur les personnes attendues (phase 3) sinon invités prévus. |
| US-6.6 | En tant que client, je veux poser une question libre                                     | Réponse en français, chiffres identiques à 6a ; toute action proposée s'affiche en brouillon avec « Confirmer » / « Annuler ».   |

---

## 11. Architecture fonctionnelle

### 11.1 L'événement au centre

```mermaid
flowchart TB
    EV((Event))
    EV --> INFO[Informations générales<br/>✅ existant]
    EV --> BUD[Budget<br/>postes · dépenses · paiements]
    EV --> PRO[Prestataires<br/>✅ event_providers]
    PRO --> QR[Demandes de devis<br/>✅ quote_requests]
    QR --> QU[Devis<br/>✅ quotes]
    QU --> BK[Réservations<br/>✅ bookings]
    BK --> BUD
    EV --> GST[Invités · groupes · RSVP]
    GST --> INV[Invitations<br/>lien commun · liens personnels]
    EV --> TSK[Tâches · échéances]
    EV --> PLN[Planning du jour J]
    PLN --> BK
    EV --> DOC[Documents · notes]
    EV --> MB[Moodboards]
    EV --> MEM[Membres · rôles]
    EV --> ACT[Activité]
    TSK -. calcule .-> PROG[Progression]
    BUD -. alimente .-> TSK
    BK -. coche .-> TSK
```

### 11.2 Responsabilités des modules

| Module        | Possède (écrit)                                               | Lit                               | Produit pour les autres                              |
| ------------- | ------------------------------------------------------------- | --------------------------------- | ---------------------------------------------------- |
| Informations  | `events`                                                      | —                                 | Date (échéances), invités prévus, type (checklist)   |
| Prestataires  | `event_providers` (existant)                                  | Catalogue, demandes, devis        | Réservations → budget, planning, tâches automatiques |
| Budget        | `event_budget_categories`, `event_expenses`, `event_payments` | Devis et réservations liés        | Alertes, indicateurs, recommandations                |
| Invités       | `event_guests`, `event_guest_groups`, `event_invitations`     | —                                 | Personnes attendues (budget par personne, quantités) |
| Organisation  | `event_tasks`, `event_timeline_items`                         | Réservations, budget, invitations | Progression, notifications                           |
| Documents     | `event_documents`, `event_notes`, bucket `event-files`        | —                                 | —                                                    |
| Collaboration | `event_members`, `event_member_invites`                       | —                                 | Rôle de chaque utilisateur (`event_role`)            |
| Inspiration   | `moodboards`, `moodboard_items`                               | Galeries des prestataires         | Partages vers la messagerie                          |
| Activité      | `event_activity` (écrit **seulement** par le serveur)         | Tous                              | Fil d'activité, traçabilité                          |
| Notifications | `notifications`                                               | Tous                              | Cloche in-app, e-mails (lot 11)                      |
| Assistant     | Rien (lecture seule)                                          | Tous les calculs de `rules/`      | Suggestions à confirmer                              |

### 11.3 Le cycle financier d'un prestataire

```mermaid
stateDiagram-v2
    [*] --> Ajoute: ajouté à l'événement
    Ajoute --> DevisDemande: demande envoyée
    DevisDemande --> DevisRecu: devis envoyé (sent)
    DevisRecu --> DevisRecu: nouvelle version
    DevisRecu --> Engage: devis accepté → Booking + EventExpense(committed)
    DevisRecu --> Clos: refusé, expiré
    DevisDemande --> Clos: déclinée, expirée, annulée
    Engage --> PartiellementPaye: acompte déclaré
    PartiellementPaye --> Paye: solde déclaré
    Engage --> Annule: réservation annulée → EventExpense(cancelled)
    PartiellementPaye --> Annule
    Paye --> [*]
    Annule --> [*]
    Clos --> [*]
```

Règles :

1. **Reçu** (`DevisRecu`) : jamais dans l'engagé ; visible en estimation.
2. **Engagé** : naît **uniquement** de l'acceptation (règle n° 5) ou d'une saisie manuelle ; montant copié de la
   réservation (une réservation est un engagement figé).
3. **Payé** : la somme des paiements déclarés ; ne dépasse pas l'engagé sans avertissement.
4. **Annulé** : la dépense sort de l'engagé ; les paiements déjà déclarés restent visibles (D8).

### 11.4 Calcul de la progression

La progression est une **fonction pure** `computeEventProgress(tasks, today)` dans `rules/` :

- Elle compte les tâches dont le statut est `done` parmi les tâches **non ignorées** (`skipped` exclues).
- Certaines tâches sont **automatiques** : elles portent une clé de règle (`autoRule`, ex. `provider_booked:<groupId>`,
  `budget_set`, `invitations_shared`, `guest_list_started`). Leur état `done` est **calculé** à partir des faits
  (réservations, budget, invitations) au moment de la lecture, comme les statuts des prestataires aujourd'hui. Le
  client peut toujours cocher ou ignorer une tâche automatique à la main (sa décision l'emporte).
- Option à valider (D4) : pondérer par **jalons** (ex. « Prestataires essentiels réservés » vaut plus que « Choisir
  les faire-part »). Proposition : pas de pondération en phase 1 (simple et explicable), pondération étudiée en
  phase 4 avec les modèles de checklist.

---

## 12. Modèle de données cible

### 12.1 Principes (repris de l'existant)

- Schémas Zod dans `packages/common/src/schemas/` = source de vérité ; types déduits ; un fichier par bloc
  (`eventBudget.ts`, `eventGuest.ts`, `eventTask.ts`, `eventTimeline.ts`, `eventMember.ts`, `moodboard.ts`,
  `eventActivity.ts`, `notification.ts`).
- Montants en **centimes entiers** (`amountInCentsSchema`), jours `AAAA-MM-JJ`, dates-heures ISO UTC ; heures du jour
  J en `HH:MM` locales à l'événement (fuseau Europe/Paris au lancement, D20).
- Identifiants `uuid` en base, lisibles dans le seed (`task-mariage-1`).
- **Tout ce qui se calcule ne se stocke pas** : totaux, progression, personnes attendues, statuts.
- Suppression : douce pour l'événement (existant) ; les enfants sont supprimés en cascade lors de la purge
  (`purge_deleted_events`, tâche de nuit existante).

### 12.2 Diagramme des entités

Entités existantes (✅) et nouvelles (🆕), les colonnes complètes sont au § 12.3.

```mermaid
erDiagram
    PROFILES ||--o{ EVENTS : "organise (client_id)"
    EVENTS ||--o{ EVENT_PROVIDERS : "contient"
    PROVIDER_PROFILES ||--o{ EVENT_PROVIDERS : "est ajouté"
    EVENT_PROVIDERS |o--o| QUOTE_REQUESTS : "demande liée"
    QUOTE_REQUESTS ||--o{ QUOTES : "reçoit"
    QUOTES ||--o| BOOKINGS : "devient"
    EVENTS ||--o{ EVENT_BUDGET_CATEGORIES : "répartit"
    EVENTS ||--o{ EVENT_EXPENSES : "engage"
    EVENT_BUDGET_CATEGORIES ||--o{ EVENT_EXPENSES : "classe"
    BOOKINGS |o--o| EVENT_EXPENSES : "génère"
    EVENT_EXPENSES ||--o{ EVENT_PAYMENTS : "est payée par"
    EVENTS ||--o{ EVENT_GUEST_GROUPS : "regroupe"
    EVENTS ||--o{ EVENT_GUESTS : "invite"
    EVENT_GUEST_GROUPS |o--o{ EVENT_GUESTS : "range"
    EVENTS ||--o{ EVENT_INVITATIONS : "partage"
    EVENTS ||--o{ EVENT_TASKS : "planifie"
    EVENTS ||--o{ EVENT_TIMELINE_ITEMS : "déroule le jour J"
    BOOKINGS |o--o{ EVENT_TIMELINE_ITEMS : "intervient"
    EVENTS ||--o{ EVENT_DOCUMENTS : "stocke"
    EVENTS ||--o| EVENT_NOTES : "annote"
    EVENTS ||--o{ EVENT_MEMBERS : "partage avec"
    PROFILES ||--o{ EVENT_MEMBERS : "collabore"
    EVENT_MEMBERS |o--o{ EVENT_TASKS : "est assigné"
    EVENTS ||--o{ MOODBOARDS : "inspire"
    MOODBOARDS ||--o{ MOODBOARD_ITEMS : "contient"
    EVENTS ||--o{ EVENT_ACTIVITY : "journalise"
    PROFILES ||--o{ NOTIFICATIONS : "reçoit"
```

### 12.3 Les entités, champ par champ

#### Existantes, à faire évoluer (🔧)

| Entité                    | Évolution proposée                                                                                                                                                      | Phase |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- |
| `Event`                   | Aucun nouveau champ obligatoire. Facultatifs : `startTime` (heure de début, planning), `venueName` (lieu), `coverImagePath` (bandeau personnalisé, D6)                  | 1, 4  |
| `EventProvider`           | Inchangé. La « famille » du prestataire reste calculée (`providerGroupId`)                                                                                              | —     |
| `QuoteRequest`            | Option D5 : `eventId` facultatif pour rattacher une demande envoyée hors événement (aujourd'hui le lien passe par `event_providers.quote_request_id`)                   | 2     |
| `Booking`                 | Inchangé (montants figés) ; les statuts `deposit_paid` / `fully_paid` restent réservés au futur paiement en ligne : **ne pas** les utiliser pour les paiements déclarés | —     |
| `Conversation`, `Message` | Pièces jointes (schéma existant) utilisées pour partager un moodboard / un document                                                                                     | 5     |

#### Nouvelles (🆕)

**`EventBudgetCategory`** (phase 2) : `id`, `eventId`, `label` (1-60), `groupId?` (famille Wenzee liée, pour ranger
automatiquement les devis), `plannedAmount?` (centimes), `position`, timestamps.

**`EventExpense`** (phase 2) : `id`, `eventId`, `categoryId?`, `label` (1-120), `amount` (centimes > 0), `status`
(`committed` | `cancelled`), `source` (`booking` | `manual`), `bookingId?` (unique, rempli si `source = booking`),
`eventProviderId?`, `note?`, timestamps. Pas de statut « estimé » stocké : les devis reçus sont calculés (règle d'or).

**`EventPayment`** (phase 2) : `id`, `expenseId`, `kind` (`deposit` | `balance` | `other` | `refund`), `amount`
(centimes, négatif seulement pour `refund`), `dueDate?`, `paidAt?` (jour ; absent = à payer), `method?` (`transfer` |
`cash` | `card` | `other`), `note?`, timestamps. L'échéancier = les paiements sans `paidAt`.

**`EventGuestGroup`** (phase 3) : `id`, `eventId`, `label` (1-60), `position`.

**`EventGuest`** (phase 3, reprend la maquette) : `id`, `eventId`, `groupId?`, `firstName`, `lastName?`, `email?`,
`phone?` (normalisé), `status` (`pending` | `confirmed` | `declined`), `companions` (0-10), `children` (0-10),
`dietary` (liste fermée), `dietaryNote?`, `privateNote?`, `comment?` (de l'invité, 280), `source` (`organizer` |
`import` | `invite_link` | `personal_link`), `respondToken?` (haché, pour changer d'avis), `respondedAt?`,
`lastRemindedAt?`, `tableId?` (plan de table, plus tard), timestamps. Index uniques partiels `(event_id, lower(email))`
et `(event_id, phone)`.

**`EventInvitation`** (phase 3) : `id`, `eventId`, `code` (aléatoire long, unique), `kind` (`shared` | `personal`),
`guestId?` (si personnel), `message?` (mot de l'organisateur), `disabledAt?`, `expiresAt` (= date de l'événement),
timestamps.

**`EventTask`** (phases 1 et 4) : `id`, `eventId`, `label` (1-120), `description?`, `status` (`todo` | `done` |
`skipped`), `dueDate?`, `dueOffsetDays?` (décalage d'origine du modèle), `dueDateEdited` (booléen), `templateKey?`,
`autoRule?`, `assigneeMemberId?` (phase 5), `assigneeLabel?` (texte libre avant la phase 5), `position`,
`completedAt?`, `completedBy?`, timestamps.

**`EventTimelineItem`** (phase 4) : `id`, `eventId`, `startTime` (`HH:MM`), `endTime?`, `title`, `location?`,
`bookingId?` (prestataire réservé concerné), `instructions?` (consignes), `responsibleLabel?`, `position`, timestamps.

**`EventDocument`** (phase 1 ou 4, D6) : `id`, `eventId`, `storagePath` (`event-files/<eventId>/…`), `fileName`,
`mimeType`, `sizeBytes`, `label?`, `uploadedBy`, `createdAt`.

**`EventNote`** (phase 1) : `eventId` (clé), `content` (≤ 5 000), `updatedBy`, `updatedAt`. Une note par événement
au départ.

**`EventMember`** (phase 5) : `id`, `eventId`, `userId`, `role` (`owner` | `editor` | `contributor` | `viewer`),
`invitedBy`, `createdAt`. Le propriétaire est `events.client_id` (pas de ligne obligatoire, D13).

**`EventMemberInvite`** (phase 5) : `id`, `eventId`, `role`, `tokenHash`, `email?`, `expiresAt`, `acceptedAt?`,
`acceptedBy?`, `createdBy`.

**`Moodboard`** (phase 5) : `id`, `ownerId`, `eventId?` (null = collection personnelle, D16), `title`, `position`,
timestamps. **`MoodboardItem`** : `id`, `moodboardId`, `kind` (`provider_media` | `upload`), `providerMediaPath?`,
`providerId?`, `storagePath?`, `caption?`, `position`, `createdAt`.

**`EventActivity`** (phase 1) : `id`, `eventId`, `actorId?` (null = système ou invité sans compte), `kind` (liste
fermée : `event_created`, `provider_added`, `quote_requested`, `quote_received`, `quote_accepted`, `booking_cancelled`,
`expense_added`, `payment_recorded`, `task_done`, `guest_responded`, `member_joined`…), `payload` (JSON limité :
ids et libellés, **jamais** de coordonnées), `createdAt`. Ajout seulement, jamais modifié ni supprimé (comme
`moderation_actions`).

**`Notification`** (phase 1, prévue au MVP mais jamais construite) : `id`, `userId`, `kind`, `eventId?`, `title`,
`body`, `link`, `readAt?`, `dedupeKey` (unique, pour l'idempotence), `createdAt`. Canaux suivant
`User.notificationPrefs` (existant).

### 12.4 Ce qui reste calculé (fonctions de `rules/`)

| Fonction (proposée)      | Entrées                                             | Sorties                                                                  | Remplace / complète                                              |
| ------------------------ | --------------------------------------------------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------- |
| `summarizeEventFinances` | budget, postes, dépenses, paiements, derniers devis | total, engagé, reçus, payé, reste, reste à payer, % , par poste, alertes | Étend `computeEventBudget` (garder sa signature pour l'existant) |
| `budgetAlertLevel`       | engagé, total                                       | `ok` / `warning` (≥ 80 %) / `over` (> 100 %)                             | Nouvelle (seuils D7)                                             |
| `projectedCategoryUsage` | poste, devis reçu                                   | % du poste si ce devis était accepté                                     | Nouvelle                                                         |
| `computeEventProgress`   | tâches (avec faits pour les automatiques)           | faites, total, %                                                         | Nouvelle                                                         |
| `resolveAutoTask`        | `autoRule`, faits de l'événement                    | `done` ou non                                                            | Nouvelle                                                         |
| `taskDueDate`            | date de l'événement, décalage, aujourd'hui          | échéance                                                                 | Nouvelle                                                         |
| `expectedAttendees`      | invités                                             | confirmés, attendus, possibles                                           | Nouvelle (maquette Invités)                                      |
| `findGuestDuplicates`    | invités existants, lignes importées                 | bloquants / avertissements                                               | Nouvelle                                                         |
| `canRespondToInvitation` | invitation, date, aujourd'hui                       | `RuleResult`                                                             | Nouvelle                                                         |
| `canMemberDo`            | rôle, action                                        | booléen (miroir TypeScript de la RLS, pour cacher les boutons)           | Nouvelle (phase 5)                                               |
| `estimateQuantities`     | personnes attendues, type, ratios                   | quantités indicatives                                                    | Nouvelle (phase 6)                                               |

### 12.5 Migrations (principe)

Une migration par lot, nommée comme aujourd'hui (`AAAAMMJJHHMMSS_<sujet>.sql`), avec son fichier pgTAP numéroté
(`16_…test.sql` et suivants), le seed de démo régénéré par `pnpm db:seed-sql`, et les tests de contrat
correspondants. **Aucune migration n'est créée par ce document.**

### 12.6 Historique et traçabilité

- `event_activity` = ce que le **client** voit (fil d'activité, lisible).
- Les actions sensibles (changement de rôle, suppression d'un membre, désactivation d'un lien, suppression d'un
  événement) sont **toujours** journalisées, avec l'auteur.
- Les écritures du journal se font dans les fonctions SQL et triggers (`security definer`), jamais depuis l'écran :
  le client ne peut pas falsifier l'historique.
- Pas d'historique « version par version » de chaque champ en V2 (coût et complexité) : à étudier si la
  collaboration le rend nécessaire (D15).

---

## 13. Architecture technique recommandée

Chaque ligne distingue **ce qui existe** (à garder) de **ce qui est recommandé** (à valider).

### 13.1 Frontend

| Sujet                | Existant                                                        | Recommandation V2                                                                                                                                                                        |
| -------------------- | --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Organisation du site | `apps/web/src/features/<fonctionnalité>/{components,pages,lib}` | Garder `features/events/` pour le cockpit ; un sous-dossier par module (`events/budget/`, `events/guests/`, `events/tasks/`, `events/timeline/`…) pour éviter un dossier de 100 fichiers |
| Navigation           | Onglets Radix dans `EventDetailsPage` (`?onglet=`)              | Garder le paramètre `?onglet=` (liens existants, D3) ; sur ordinateur, menu de l'événement (réutiliser `SpaceSidebar` ou une colonne d'onglets verticaux)                                |
| Données              | Hooks TanStack Query dans `@afro/common/queries`, `queryKeys`   | Un hook par opération ; clés sous `['events', id, '<module>']` pour invalider finement ; mise à jour optimiste pour cocher une tâche ou un RSVP manuel                                   |
| Formulaires          | React Hook Form + Zod, schémas partagés (`utils/*Form.ts`)      | Idem pour chaque module                                                                                                                                                                  |
| État local           | Zustand (session, favoris, menus)                               | Rien de nouveau ; l'état serveur reste dans TanStack Query                                                                                                                               |
| Graphiques           | `BudgetRing` en SVG maison (décision du 10/12/2026)             | Jauges par poste en SVG maison ; Recharts **seulement** si une vraie courbe devient nécessaire (décision existante)                                                                      |
| App mobile           | Expo Router, NativeWind, `AppBottomSheet`, i18next              | Mêmes hooks et règles ; textes dans `i18n/fr.ts` et `en.ts` ; panneau du bas pour les actions courtes, écran dédié pour les formulaires longs                                            |
| Textes du site       | En dur, en français ; vocabulaire commun dans `i18n/valeurs.ts` | Les libellés de statuts, rôles, restrictions alimentaires vont dans `valeurs.ts` (site + app)                                                                                            |

### 13.2 Backend

| Sujet                     | Existant                                                                          | Recommandation V2                                                                                                                                                     |
| ------------------------- | --------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Données et règles d'accès | Supabase Postgres, RLS sur chaque table, vues pour les colonnes privées           | Une table par entité du § 12 ; RLS **toutes** basées sur `event_role(event_id)`                                                                                       |
| Actions multi-tables      | Fonctions SQL (`accept_quote`, `request_event_quote`, `update_my_conversations`…) | `accept_quote` étendu (dépense + échéancier + activité) ; `import_event_guests` ; `respond_to_invitation` ; `generate_event_checklist` ; `accept_event_member_invite` |
| Extérieur                 | Aucune Edge Function (prévues pour e-mails et Stripe)                             | E-mails (lot 11 : service d'envoi à choisir, Resend ou Brevo cités dans la conception) ; assistant 6b. Rien d'autre                                                   |
| Tâches automatiques       | `pg_cron` (3 tâches de nuit)                                                      | Ajouter : notifications d'échéance (tâches, paiements), expiration des invitations de membres                                                                         |
| Temps réel                | Realtime pour la messagerie                                                       | Optionnel pour les RSVP et l'activité (le cockpit peut se contenter d’un rafraîchissement à l’ouverture et au focus ; décision technique secondaire, § 18)            |
| Faux serveur              | MSW + `mockDb` + seed relatif à `now`                                             | Chaque module a ses handlers, son seed (événement « Mariage d'Aïssatou » enrichi) et ses tests de contrat                                                             |

**Pourquoi ne pas changer d'architecture** : la stratégie Supabase (validée le 02/12/2026) a déjà prouvé qu'elle
porte des règles multi-tables (devis, réservations) et des droits fins (admin, comptes séparés). Les modules V2 sont
du même type. Une API maison n'apporterait que du code en plus.

### 13.3 API (`ApiClient`)

Nouvelles opérations, regroupées par domaine, chacune implémentée **deux fois** (faux serveur et Supabase) et
couverte par un test de contrat :

| Domaine              | Opérations (noms indicatifs)                                                                                                                                                                                                                                                                     |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Cockpit              | `getEventOverview(eventId)` (agrégat : progression, finances résumées, prochaines tâches, attendus, activité), `listEventActivity(eventId, cursor)`                                                                                                                                              |
| Budget               | `listBudgetCategories`, `upsertBudgetCategory`, `deleteBudgetCategory`, `listEventExpenses`, `createExpense`, `updateExpense`, `deleteExpense`, `recordPayment`, `updatePayment`, `deletePayment`, `compareEventQuotes(eventId, groupId)`, `linkQuoteRequestToEvent`                             |
| Invités              | `listEventGuests(query)`, `createGuest`, `updateGuest`, `deleteGuests(ids)`, `importGuests(rows, mode)`, `listGuestGroups`, `upsertGuestGroup`, `deleteGuestGroup`, `exportGuests` (côté client), `getInvitationLink`, `regenerateInvitationLink`, `disableInvitationLink`, `markGuestsReminded` |
| Public (sans compte) | `getPublicInvitation(code)`, `respondToInvitation(code, input)` (hors session, limité en débit)                                                                                                                                                                                                  |
| Organisation         | `listEventTasks`, `createTask`, `updateTask`, `deleteTask`, `reorderTasks`, `generateChecklist(eventId)`, `listTimeline`, `upsertTimelineItem`, `deleteTimelineItem`, `listMyTimelineForBooking(bookingId)` (prestataire)                                                                        |
| Documents            | `listEventDocuments`, `uploadEventDocument`, `deleteEventDocument`, `getEventNote`, `saveEventNote`                                                                                                                                                                                              |
| Collaboration        | `listEventMembers`, `createMemberInvite`, `acceptMemberInvite(token)`, `updateMemberRole`, `removeMember`, `leaveEvent`                                                                                                                                                                          |
| Inspiration          | `listMoodboards`, `createMoodboard`, `addMoodboardItem`, `removeMoodboardItem`, `shareMoodboard(conversationId)`                                                                                                                                                                                 |
| Notifications        | `listNotifications`, `markNotificationsRead`, `unreadNotificationCount`                                                                                                                                                                                                                          |
| Assistant            | `getEventRecommendations(eventId)` (6a, calculé), `askEventAssistant(eventId, question)` (6b, Edge Function)                                                                                                                                                                                     |

### 13.4 Modèle de permissions (principe technique)

```sql
-- Proposition (phase 1) : une seule fonction qui dit le rôle de l'utilisateur sur un événement.
-- En phase 1, seul le propriétaire existe ; la phase 5 ajoute la table event_members sans toucher aux politiques.
create function public.event_role(p_event_id uuid) returns text
language sql stable security definer set search_path = '' as $$
  select case
    when e.client_id = (select auth.uid()) then 'owner'
    else (select m.role from public.event_members m
          where m.event_id = e.id and m.user_id = (select auth.uid()))
  end
  from public.events e
  where e.id = p_event_id and e.deleted_at is null;
$$;
-- Exemple de politique : lire les tâches si on a un rôle quelconque sur l'événement.
-- create policy "Lire les tâches" on public.event_tasks for select to authenticated
--   using (public.event_role(event_id) is not null);
```

Ce bloc est **illustratif** (la table `event_members` n'existe qu'en phase 5 ; en phase 1 la fonction ne lit que
`client_id`). Rappel du piège connu (S9) : révoquer `EXECUTE` des fonctions internes « from public, anon,
authenticated », et vérifier que les vues qui les appellent fonctionnent toujours.

### 13.5 Fichiers

| Existant                                                                                            | Recommandation V2                                                                                                                                                                                                                                                           |
| --------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Buckets **publics** `provider-media` (10 Mo) et `avatars` (5 Mo) ; `storage.ts` dépose les data URL | Nouveau bucket **privé** `event-files`, chemins `<eventId>/<module>/<uuid>.<ext>` ; politiques Storage basées sur `event_role` ; lecture par **URL signées** à durée courte ; types et tailles limités ; suppression des fichiers à la purge de l'événement (tâche de nuit) |

### 13.6 Authentification

Inchangée : Supabase Auth (e-mail + mot de passe avec code à 6 chiffres, Google PKCE), session Zustand +
localStorage (site), AsyncStorage (app), comptes séparés (`accountType`), admin (`isAdmin`). Nouveautés :

- **Invités sans compte** : pas de session ; accès par code d'invitation + jeton de réponse (haché en base),
  uniquement via des fonctions SQL ouvertes à `anon` et limitées.
- **Collaborateurs** : comptes **client** (D13) ; un compte prestataire invité comme collaborateur serait refusé, ou
  autorisé en lecture seule : à trancher.

### 13.7 Notifications

1. **In-app** (phase 1) : table `notifications`, cloche dans la navbar et l'onglet Profil, compteur ; écrites par les
   fonctions SQL et `pg_cron` avec une `dedupeKey`.
2. **E-mail** (avec le lot 11) : Edge Function qui lit les notifications non envoyées selon `notificationPrefs`.
3. **Push mobile** : **pas de bibliothèque présente** (`expo-notifications` n'est pas installé) : à étudier après la
   V2 (décision technique secondaire, § 18).

### 13.8 Synchronisation Web / Mobile

- Une seule source de vérité : la base Supabase. Le site et l'app utilisent **les mêmes hooks** et **les mêmes
  règles** de `@afro/common` ; aucun calcul financier n'est réécrit dans un écran.
- Rafraîchissement : TanStack Query (`staleTime` court sur le cockpit, invalidation après chaque mutation,
  rechargement au retour au premier plan dans l'app).
- Conflits : « dernier qui écrit gagne » pour les champs simples ; `updated_at` renvoyé et vérifié sur les notes
  (édition concurrente en phase 5, message « Modifié par Fatou entre-temps »).
- Hors ligne : non prévu en V2.

### 13.9 Gestion des erreurs

Existant à réutiliser : `ApiError { status, code, message }`, erreurs métier SQL `hint = 'statut:code'` traduites
par `fromDbError`, messages en français, toasts. Nouveaux codes à prévoir : `guest_duplicate` (409),
`invitation_closed` (410), `invitation_rate_limited` (429), `member_role_forbidden` (403), `expense_from_booking`
(409, dépense non modifiable), `file_too_large` (413), `assistant_unavailable` (503).

### 13.10 Tests

| Niveau              | Outil (existant)                                                  | Exigence V2                                                                                          |
| ------------------- | ----------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Règles et schémas   | Vitest                                                            | Chaque fonction de § 12.4, cas limites (0, budget nul, dépassement, dates à cheval sur minuit Paris) |
| Contrat API         | `api/contract/*.contract.ts` (mock + Supabase)                    | Un fichier par domaine V2 ; scénarios chiffrés de § 10.2                                             |
| Sécurité base       | pgTAP                                                             | Matrice des permissions (§ 15.2) : propriétaire, chaque rôle, autre client, prestataire, anonyme     |
| Écrans site         | Vitest + Testing Library + MSW                                    | Chargement, vide, erreur, interaction pour chaque module                                             |
| Écrans app          | Jest + Testing Library React Native                               | Idem                                                                                                 |
| Parcours            | Playwright (390 × 844 et 1280 × 800), `@axe-core/playwright`      | Création → budget → devis accepté → paiement ; invités → lien → RSVP ; checklist → progression       |
| Validation visuelle | Méthode `conventions.md` (3 cycles, `docs/<sujet>-validation.md`) | Pour chaque écran maquetté                                                                           |

### 13.11 Performance

- La vue d'ensemble se charge en **une** requête (vue ou fonction SQL agrégée), pas 8.
- Listes d'invités paginées côté serveur au-delà de 200 lignes ; index sur `(event_id, status)`, `(event_id, due_date)`.
- Images de moodboard redimensionnées avant envoi (`expo-image-manipulator` existe dans l'app ; canvas côté site).

---

## 14. Expérience Web et Mobile

### 14.1 Principes communs

- **Mêmes écrans, mêmes mots, même ordre** sur le site et l'app (principe de la note V2).
- Charte inchangée : ivoire / crème en fond, brun profond pour le texte et le menu latéral, terre intense pour les
  actions principales, soleil et ocre pour les accents, Nunito ; composants shadcn existants côté site, composants
  NativeWind existants côté app.
- **Tutoiement** dans l'espace client (choix n° 83).
- États vides utiles (une action), squelettes de chargement, « Annuler » après une suppression, confirmations pour
  les actions destructives.
- Accessibilité : contrastes de la charte, `aria-label` sur les jauges (comme `BudgetRing`), « réduire les
  animations » respecté.

### 14.2 Ordinateur

| Élément           | Proposition                                                                                                                                                                                                                                      |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Navigation        | Menu de l'événement à gauche (Vue d'ensemble, Budget, Prestataires, Invités, Tâches, Planning, Documents, Inspiration, Équipe), bandeau de l'événement en haut ; D3 : réutiliser `SpaceSidebar` (brun, comme l'espace pro) ou une colonne claire |
| Vue d'ensemble    | Grille de cartes : progression, budget (anneau), prestataires par famille, invités (confirmés / attendus), prochaines tâches, paiements à venir, activité                                                                                        |
| Tableaux          | Invités, dépenses, comparateur de devis : tableaux triables, sélection multiple, actions groupées (comme « Demandes reçues » de l'espace pro)                                                                                                    |
| Panneaux latéraux | Détail d'un invité, d'une dépense, d'une tâche ouvert à droite sans quitter la liste                                                                                                                                                             |
| Raccourcis        | « + » contextuel par module                                                                                                                                                                                                                      |

### 14.3 Téléphone (site responsive et app)

| Élément          | Proposition                                                                                                                                                            |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Navigation       | En-tête `MobilePageHeader` (existant) + onglets défilants collés (existant) ; au-delà de 5 modules, un onglet « Plus » qui ouvre un panneau du bas                     |
| Cartes compactes | Une carte par invité, dépense, tâche ; informations secondaires dans le détail                                                                                         |
| Pages dédiées    | Formulaires longs (dépense, invité, import CSV, créneau) en plein écran                                                                                                |
| Panneaux du bas  | Actions courtes : changer un statut RSVP, cocher / reporter une tâche, déclarer un paiement, partager le lien (vaul côté site, `AppBottomSheet` côté app)              |
| Tactile          | Cibles de 44 px minimum (`MobileHeaderButton`), clavier adapté (`inputMode` numérique pour les montants), barre du bas masquée clavier ouvert (`usePhoneKeyboardOpen`) |
| Zones sûres      | `env(safe-area-inset-*)` côté site, `react-native-safe-area-context` côté app                                                                                          |

### 14.4 Parité des plateformes

| Module            | Site ordinateur                                   | Site téléphone    | App mobile                                      |
| ----------------- | ------------------------------------------------- | ----------------- | ----------------------------------------------- |
| Cockpit           | Phase 1                                           | Phase 1           | Fin de phase 1 (D2)                             |
| Budget            | Phase 2                                           | Phase 2           | Fin de phase 2                                  |
| Invités           | Phase 3                                           | Phase 3           | Fin de phase 3                                  |
| Import CSV        | Phase 3                                           | Phase 3 (fichier) | À étudier (sélecteur de fichiers, non installé) |
| Page d'invitation | Site seulement (lien public, pas besoin de l'app) | Site              | —                                               |
| Organisation      | Phase 4                                           | Phase 4           | Fin de phase 4                                  |
| Collaboration     | Phase 5                                           | Phase 5           | Fin de phase 5                                  |
| Assistant         | Phase 6                                           | Phase 6           | Fin de phase 6                                  |

---

## 15. Sécurité et permissions

### 15.1 Principes

1. **Isolation par événement** : aucune ligne d'un module n'est lisible sans un rôle sur son événement, vérifié par
   la base (RLS), pas seulement par l'écran.
2. **Moindre privilège** : chaque rôle n'a que ce qu'il lui faut ; le budget est le plus sensible.
3. **Validation côté serveur** : contraintes SQL (`check`), triggers et fonctions reprennent les règles Zod ; un
   écran trafiqué ne peut pas écrire une donnée invalide.
4. **Traçabilité** : actions importantes journalisées (`event_activity`), non modifiables.
5. **Les prestataires ne voient jamais le budget exact** (décision n° 58), ni la liste d'invités, ni les notes.

### 15.2 Matrice des permissions (proposition, D13 à D15)

| Action                                | Propriétaire | Co-organisateur (`editor`) | Contributeur (`contributor`) | Lecture seule (`viewer`) | Prestataire réservé            | Invité sans compte   |
| ------------------------------------- | ------------ | -------------------------- | ---------------------------- | ------------------------ | ------------------------------ | -------------------- |
| Voir la vue d'ensemble                | ✅           | ✅                         | ✅ (sans budget)             | ✅ (sans budget, D15)    | —                              | —                    |
| Modifier les informations             | ✅           | ✅                         | —                            | —                        | —                              | —                    |
| Supprimer l'événement                 | ✅           | —                          | —                            | —                        | —                              | —                    |
| Budget, dépenses, paiements           | ✅           | ✅                         | —                            | — (D15)                  | —                              | —                    |
| Demander des devis, accepter un devis | ✅           | — (D14)                    | —                            | —                        | —                              | —                    |
| Invités (lire, écrire)                | ✅           | ✅                         | ✅                           | Lire                     | —                              | Sa réponse seulement |
| Tâches                                | ✅           | ✅                         | Les siennes + cocher         | Lire                     | —                              | —                    |
| Planning du jour J                    | ✅           | ✅                         | Lire                         | Lire                     | Ses créneaux (lecture)         | —                    |
| Documents, notes                      | ✅           | ✅                         | Lire                         | Lire                     | —                              | —                    |
| Moodboards                            | ✅           | ✅                         | ✅                           | Lire                     | Le moodboard partagé (lecture) | —                    |
| Membres et rôles                      | ✅           | — (D13)                    | —                            | —                        | —                              | —                    |
| Voir l'activité                       | ✅           | ✅                         | ✅ (sans finances)           | ✅ (sans finances)       | —                              | —                    |

Accepter un devis engage le client juridiquement (adresse, réservation) : proposition de le **réserver au
propriétaire** (D14).

### 15.3 Page d'invitation publique

- Code aléatoire long (≥ 128 bits), pas l'id de l'événement ; désactivable, régénérable, expire après la date.
- Ne montre que : nom de l'événement, date, ville (adresse exacte : question n° 50), mot de l'organisateur.
- Réponses via `respond_to_invitation` (seule fonction ouverte à `anon`), limitées par code et par jeton ; limitation
  de débit par adresse IP à étudier (Supabase ne la fournit pas en SQL : Edge Function ou réglage de la passerelle,
  décision technique secondaire, § 18).
- Jeton de réponse stocké **haché** ; jamais de liste d'invités renvoyée.

### 15.4 Données personnelles (RGPD)

| Donnée                    | Sensibilité                                      | Mesure                                                                                                                                            |
| ------------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Coordonnées des invités   | Données de tiers, saisies par le client          | Facultatives ; visibles par l'organisateur et les rôles autorisés ; supprimées avec l'événement (n° 53)                                           |
| Restrictions alimentaires | Peuvent révéler une religion ou un état de santé | Liste fermée + texte libre court ; jamais transmises aux prestataires avec le nom (récapitulatif anonyme) ; jamais envoyées à un fournisseur d'IA |
| Notes privées             | Libres                                           | Jamais partagées ; avertissement « n'écris pas d'informations sensibles »                                                                         |
| Documents                 | Contrats, pièces d'identité possibles            | Bucket privé, URL signées, purge avec l'événement                                                                                                 |
| Activité                  | Journal                                          | Sans coordonnées ; anonymisé à la suppression du compte (fonction `delete_my_account` à étendre)                                                  |

À faire avant l'ouverture : mettre à jour la politique de confidentialité (`/confidentialite`) et la faire relire
(question n° 6).

### 15.5 Assistant IA

- Ne reçoit que des **agrégats** (montants, nombres, familles, échéances), jamais de nom ni de coordonnée d'invité.
- N'écrit rien : il renvoie des **propositions** que l'écran affiche avec « Confirmer ».
- Clé du fournisseur uniquement dans les secrets de l'Edge Function, jamais dans le site ou l'app.

---

## 16. KPIs

Les indicateurs se calculent **en SQL sur la base Supabase** (vues réservées aux admins, comme `adminViews`), et
s'affichent dans le back-office admin. Aucun outil d'analyse tiers n'est présent dans le dépôt : en ajouter un est
une décision technique secondaire (§ 18). Période par défaut : 30 jours glissants ; les comptes de démo sont exclus.

| KPI                                         | Définition                                             | Méthode de calcul                                                                                                                                                                    | Cible indicative (à fixer par Mouss) |
| ------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------ |
| Événements créés                            | Événements créés sur la période                        | `count(*) from events where created_at` dans la période (supprimés compris)                                                                                                          | —                                    |
| Événements actifs                           | Événements à venir modifiés dans les 30 derniers jours | Événements non supprimés, `date >= today`, avec au moins une ligne `event_activity` d'un utilisateur sur 30 jours                                                                    | —                                    |
| Prestataires ajoutés                        | Prestataires ajoutés aux événements                    | `count(*) from event_providers` sur la période ; moyenne par événement actif                                                                                                         | ≥ 3 par événement actif              |
| Demandes de devis                           | Demandes envoyées, et part venant d'un événement       | `count(*) from quote_requests` ; part = demandes liées à un `event_providers` / total                                                                                                | Part ≥ 50 %                          |
| Invités enregistrés                         | Invités saisis ou importés                             | `count(*) from event_guests` ; moyenne par événement ayant au moins un invité                                                                                                        | —                                    |
| Taux de confirmation RSVP                   | Part des invités ayant répondu « oui »                 | confirmés / (confirmés + déclinés + en attente) sur les événements passés ; et taux de réponse = (confirmés + déclinés) / total                                                      | Réponse ≥ 70 %                       |
| Tâches terminées                            | Tâches passées en `done` sur la période                | `count(*) from event_tasks where completed_at` dans la période ; moyenne par événement actif                                                                                         | —                                    |
| Événements avec budget renseigné            | Part des événements ayant un budget exact              | événements avec `budget_amount is not null` / événements créés                                                                                                                       | ≥ 60 %                               |
| Événements utilisant au moins trois modules | Part des événements actifs qui utilisent ≥ 3 modules   | Module « utilisé » = au moins une ligne : prestataires, dépenses ou postes, invités, tâches (hors modèle généré non touché), planning, documents, moodboards ; compter par événement | ≥ 40 %                               |
| Taux de finalisation des événements         | Part des événements passés « menés jusqu'au bout »     | Événements dont la date est passée et qui ont : ≥ 1 réservation `completed` **et** progression ≥ 80 % / événements passés                                                            | —                                    |

Indicateurs complémentaires utiles : rétention (clients revenus dans le cockpit au moins une fois par semaine
pendant 4 semaines), invités ayant ouvert une page d'invitation puis créé un compte (acquisition virale), délai
moyen entre création de l'événement et premier devis accepté.

---

## 17. Risques et dépendances

| Risque                                                     | Probabilité | Impact | Mesure                                                                                 |
| ---------------------------------------------------------- | ----------- | ------ | -------------------------------------------------------------------------------------- |
| L'app mobile prend du retard sur le site (déjà le cas)     | Élevée      | Élevé  | D2 : clore chaque phase par son report mobile ; logique toujours dans `@afro/common`   |
| Erreurs de calcul financier (double comptage, annulations) | Moyenne     | Élevé  | Scénarios chiffrés § 10.2 en tests unitaires + contrat ; une seule fonction de calcul  |
| Fuite de données entre membres / vers les prestataires     | Moyenne     | Élevé  | `event_role` unique, pgTAP par rôle, `/security-review` avant chaque PR de la phase 5  |
| RGPD (données d'invités, régimes alimentaires)             | Moyenne     | Élevé  | § 15.4, relecture juridique, purge                                                     |
| Abus de la page d'invitation publique                      | Moyenne     | Moyen  | Code long, limitation, désactivation, modération par l'organisateur                    |
| Cockpit surchargé, perte de la simplicité Airbnb           | Moyenne     | Moyen  | Maquettes validées, modules révélés progressivement, vue d'ensemble limitée à 6 cartes |
| Prod encore sur MSW                                        | Élevée      | Élevé  | Prérequis P-1                                                                          |
| Coût et qualité de l'assistant IA                          | Moyenne     | Moyen  | 6a sans IA d'abord ; 6b avec plafond de coût et jeu de questions de référence          |
| Pas de service d'e-mail (lot 11)                           | Élevée      | Moyen  | In-app d'abord, partage natif pour les invitations ; lot 11 en parallèle de la phase 3 |
| Volume des images (moodboards, documents)                  | Faible      | Moyen  | Quotas par événement, redimensionnement, purge                                         |
| Modèles de checklist peu adaptés aux cérémonies afro       | Moyenne     | Moyen  | Relecture par Mouss et par des clients bêta                                            |

Dépendances externes : Supabase (base, Auth, Storage, `pg_cron`, Realtime), Vercel (site), Expo / EAS (app),
service d'e-mail (à choisir, lot 11), fournisseur d'IA (à choisir, phase 6b).

---

## 18. Questions ouvertes et décisions à prendre

Ces décisions **nécessitent la validation de Mouss**. Chacune a une proposition par défaut pour ne pas bloquer
l'avancement. Elles s'ajoutent aux questions V2 déjà ouvertes (n° 49 à 54, 59, 60 de
[`questions-ouvertes.md`](../../agents/questions-ouvertes.md)), qui restent valables.

| N°  | Décision                                                           | Proposition par défaut                                                                                                                   | Bloque   |
| --- | ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| D1  | Quels prérequis (§ 9.1) faut-il finir avant la phase 1 ?           | P-1 (Supabase en prod) et P-4 (maquette) obligatoires ; P-2 en parallèle ; P-3 avant la phase 3                                          | Phase 1  |
| D2  | Rythme de l'app mobile                                             | Chaque phase se termine par son report dans l'app (pas de phase suivante avant) ; rattraper M-11, M-12, M-16 et la PR C avant la phase 1 | Toutes   |
| D3  | Navigation du cockpit sur ordinateur                               | Menu de l'événement à gauche en colonne claire (le brun reste pour l'espace pro et l'admin) ; `?onglet=` conservé                        | Phase 1  |
| D4  | Pondération de la progression                                      | Pas de pondération au départ (tâches faites / tâches non ignorées)                                                                       | Phase 1  |
| D5  | Rattacher à un événement une demande envoyée depuis une fiche      | Oui : proposition automatique si date et ville correspondent, sinon choix manuel ; une demande = un événement au plus                    | Phase 2  |
| D6  | Documents et bandeau personnalisé en phase 1 ou 4 ?                | Documents en phase 4 (avec le planning) ; bandeau photo plus tard                                                                        | Phase 1  |
| D7  | Postes de budget par défaut et seuils d'alerte (complète la n° 59) | Familles Wenzee souhaitées + « Salle » + « Autre » ; orange à 80 %, rouge au-delà de 100 %                                               | Phase 2  |
| D8  | Annulation d'une réservation déjà en partie payée                  | Dépense annulée, paiements conservés, remboursement déclarable (paiement `refund`)                                                       | Phase 2  |
| D9  | Limites de l'import CSV                                            | 2 000 lignes par import, 5 000 invités par événement                                                                                     | Phase 3  |
| D10 | Liens d'invitation : commun, personnels, ou les deux               | Les deux : commun (rapide, WhatsApp) et personnel (pré-rempli, sans doublon)                                                             | Phase 3  |
| D11 | Un invité peut-il appartenir à plusieurs groupes ?                 | Non (un groupe au plus), plus simple à filtrer et exporter                                                                               | Phase 3  |
| D12 | Où vivent les modèles de checklist                                 | Dans le code (`@afro/common`), relus par Mouss ; éditables par l'admin plus tard                                                         | Phase 4  |
| D13 | Qui peut être collaborateur, et qui gère l'équipe                  | Comptes **client** uniquement ; seul le propriétaire invite, change les rôles et retire                                                  | Phase 5  |
| D14 | Un co-organisateur peut-il demander ou accepter des devis ?        | Demander oui, accepter non (réservé au propriétaire, engagement juridique)                                                               | Phase 5  |
| D15 | La lecture seule voit-elle le budget ?                             | Non par défaut ; option « partager le budget » par membre plus tard                                                                      | Phase 5  |
| D16 | Moodboards hors événement (collections personnelles)               | Oui, `eventId` facultatif ; une collection peut être rattachée ensuite                                                                   | Phase 5  |
| D17 | Quotas d'images                                                    | 10 Mo par image, 200 images par événement                                                                                                | Phase 5  |
| D18 | Fournisseur d'IA de l'assistant conversationnel, budget mensuel    | Étude dédiée (lot 6.3) avant tout code ; 6a sans IA d'abord                                                                              | Phase 6b |
| D19 | Ratios des quantités (nourriture, boissons)                        | Ratios relus par un traiteur partenaire, affichés comme indicatifs                                                                       | Phase 6  |
| D20 | Fuseau horaire des heures du jour J                                | Europe/Paris pour tous au lancement (Île-de-France)                                                                                      | Phase 4  |

Décisions techniques secondaires (à trancher dans la PR concernée, choix par défaut noté dans
`questions-ouvertes.md` comme d'habitude) : Realtime pour les RSVP (non par défaut), limitation de débit de la page
d'invitation (Edge Function ou passerelle), outil d'analyse tiers pour les KPIs (non par défaut), push mobile
(`expo-notifications`, après la V2).

---

## 19. Plan de livraison et jalons

Les durées sont **indicatives** : elles dépendent du rythme de validation des maquettes et des tests de Mouss. Le
rythme observé en décembre 2026 est de plusieurs petites PR par jour une fois une maquette validée.

```mermaid
gantt
    title Wenzee V2 : enchaînement indicatif
    dateFormat YYYY-MM-DD
    axisFormat %d/%m
    section Prérequis
    P-1 Supabase en prod          :p1, 2027-01-04, 10d
    P-2 App mobile à niveau       :p2, 2027-01-04, 15d
    P-4 Maquette cockpit          :p4, 2027-01-04, 5d
    section P0
    Phase 1 Cockpit               :f1, after p4, 12d
    Phase 2 Budget et devis       :f2, after f1, 15d
    section P1
    Phase 3 Invités               :f3, after f1, 15d
    Phase 4 Organisation          :f4, after f2, 12d
    section P2
    Phase 5 Collaboration         :f5, after f4, 15d
    Phase 6a Recommandations      :f6a, after f4, 6d
    Phase 6b Assistant            :f6b, after f5, 12d
```

| Jalon    | Contenu                                        | Critère de passage (mesurable)                                                                                                  |
| -------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| **V2-α** | Prérequis + phase 1                            | Cockpit en prod sur Supabase ; parcours Playwright vert ; Mouss crée un événement réel et suit sa progression                   |
| **V2-β** | Phases 2 et 3 (le cœur de la valeur)           | 10 clients bêta ; ≥ 60 % d'événements avec budget ; ≥ 1 RSVP de bout en bout réussi depuis WhatsApp ; 0 écart de calcul signalé |
| **V2-γ** | Phase 4 + app mobile à parité des phases 1 à 4 | ≥ 40 % des événements actifs utilisent 3 modules ; checklist relue ; app publiée en test (Expo / EAS)                           |
| **V2-δ** | Phase 5 + 6a                                   | Matrice de permissions 100 % couverte en pgTAP ; audit de sécurité sans point bloquant                                          |
| **V2-ε** | Phase 6b                                       | Jeu de 30 questions ≥ 90 % de réponses chiffrées correctes ; coût mensuel sous le plafond fixé                                  |

Règles de livraison (inchangées) : une PR par lot, vers `dev` ; `agents/` à jour dans chaque PR ; questions et choix
par défaut dans `questions-ouvertes.md` ; nouveautés du site non reportées notées dans `reports-mobile.md` ; mise en
prod (`dev` → `main`, Changesets) seulement à la demande de Mouss.

---

## 20. Glossaire métier

| Terme                      | Définition                                                                     | Code (existant ou proposé)                     |
| -------------------------- | ------------------------------------------------------------------------------ | ---------------------------------------------- |
| Événement                  | Ce que le client organise (mariage, baptême…) ; centre du cockpit              | `Event` / `events`                             |
| Cockpit                    | L'espace de gestion d'un événement : vue d'ensemble + modules                  | `EventDetailsPage`                             |
| Organisateur, propriétaire | Le client qui a créé l'événement                                               | `events.client_id`, rôle `owner`               |
| Collaborateur, membre      | Un autre client invité à organiser                                             | `EventMember`                                  |
| Prestataire de l'événement | Un prestataire ajouté à l'événement, avec un statut calculé                    | `EventProvider`                                |
| Famille                    | Un des 8 groupes du catalogue (Traiteur, Musique…)                             | catégorie sans parent, `groupId`               |
| Prestations souhaitées     | Les familles dont le client a besoin                                           | `Event.desiredGroups`                          |
| Demande de devis           | Une demande à un prestataire                                                   | `QuoteRequest`                                 |
| Devis reçu                 | Devis envoyé par le prestataire, pas encore accepté : **pas une dépense**      | `Quote.status = sent`                          |
| Devis accepté              | Devis accepté par le client : crée une réservation                             | `Quote.status = accepted`, `Booking`           |
| Retenu                     | Prestataire marqué « retenu » par le client (préférence, pas un engagement)    | `EventProvider.retained`                       |
| Réservation                | Engagement figé (montants copiés) né d'un devis accepté                        | `Booking`                                      |
| Budget                     | Le montant total prévu, privé                                                  | `Event.budgetAmount`                           |
| Fourchette                 | La tranche de budget que voient les prestataires                               | `Event.budget`                                 |
| Poste                      | Une catégorie du budget (Traiteur, Salle…)                                     | `EventBudgetCategory`                          |
| Dépense                    | Un montant engagé (devis accepté ou saisie manuelle)                           | `EventExpense`                                 |
| Engagé                     | Somme des dépenses non annulées                                                | calculé                                        |
| Payé                       | Somme des paiements déclarés par le client (hors plateforme)                   | `EventPayment`, calculé                        |
| Acompte, solde             | Première partie (pourcentage du devis) et reste à payer d'une réservation      | `Booking.depositAmount`, `EventPayment.kind`   |
| Reste                      | Budget − engagé                                                                | calculé                                        |
| Reste à payer              | Pour chaque dépense non annulée : montant − ses paiements                      | calculé                                        |
| Dépassement                | Engagé > budget                                                                | calculé                                        |
| Invités prévus             | Le nombre donné à la création                                                  | `Event.guestCount`                             |
| Invités enregistrés        | Les lignes de la liste d'invités                                               | `EventGuest`                                   |
| Personnes attendues        | Confirmés + accompagnants + enfants                                            | calculé                                        |
| RSVP                       | La réponse d'un invité (en attente, confirmé, décliné)                         | `EventGuest.status`                            |
| Lien d'invitation          | Lien public partageable (commun ou personnel)                                  | `EventInvitation`                              |
| Tâche                      | Chose à faire avant le jour J, manuelle ou automatique                         | `EventTask`                                    |
| Tâche automatique          | Tâche cochée par un fait réel (prestataire réservé…)                           | `EventTask.autoRule`                           |
| Échéance                   | Date limite d'une tâche ou d'un paiement                                       | `dueDate`                                      |
| Planning du jour J         | Les créneaux horaires de l'événement                                           | `EventTimelineItem`                            |
| Progression                | Part des tâches non ignorées qui sont faites                                   | `computeEventProgress`                         |
| Moodboard, collection      | Tableau d'images d'inspiration, lié ou non à un événement                      | `Moodboard`, `MoodboardItem`                   |
| Activité                   | Journal des actions importantes de l'événement                                 | `EventActivity`                                |
| Notification               | Message à un utilisateur (in-app, puis e-mail)                                 | `Notification`                                 |
| Assistant                  | Recommandations calculées (6a) puis conversation (6b), sans action automatique | `getEventRecommendations`, `askEventAssistant` |
