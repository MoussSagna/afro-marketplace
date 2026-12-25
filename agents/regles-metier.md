# Règles métier

Les 9 règles de [`conception/2-modele-de-donnees.md`](conception/2-modele-de-donnees.md) (section 8),
et où elles vivent dans `packages/common/src/rules/`. Toutes sont des fonctions pures, testées à côté.

| N°  | Règle                                                                                                                                                                                            | Fonction(s)                                                                             | Fichier                  | Statut   |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------- | ------------------------ | -------- |
| 1   | Pas de `ProviderProfile` sans un **compte prestataire** (`accountType = 'provider'`, V2-1a)                                                                                                      | `canHaveProviderProfile`                                                                | `providerProfile.ts`     | ✅ lot 7 |
| 2   | Envoi en validation seulement si ≥ 1 catégorie, ≥ 3 photos, ≥ 1 formule active, une ville                                                                                                        | `getMissingProfileRequirements`, `canSubmitProfileForReview`, `canChangeProviderStatus` | `providerProfile.ts`     | ✅ lot 7 |
| 3   | Pas de demande si le prestataire est indisponible (blocage manuel ou `maxBookingsPerDay` atteint)                                                                                                | `isProviderAvailable`                                                                   | `isProviderAvailable.ts` | ✅ lot 0 |
| 4   | Pas de demande à soi-même (V2-1a : toujours vrai, un prestataire ne demande plus de devis) ; regroupe aussi la n° 3 et les garde-fous (client actif, profil publié, date entre demain et +2 ans) | `canSendQuoteRequest`                                                                   | `quoteRequest.ts`        | ✅ lot 1 |
| 5   | Accepter un devis : autres versions `superseded`, création de la `Booking`, `Unavailability`, message système                                                                                    | `canAcceptQuote`, `acceptQuote`                                                         | `acceptQuote.ts`         | ✅ lot 5 |
| 6   | Avis seulement sur une réservation `completed`, une fois, par son client                                                                                                                         | `canReviewBooking`                                                                      | `review.ts`              | ✅ lot 6 |
| 7   | Téléphones et emails masqués tant qu'il n'y a pas de réservation confirmée                                                                                                                       | `maskContactDetails`, `shouldMaskContactDetails`                                        | `contactMasking.ts`      | ✅ lot 1 |
| 8   | Note moyenne et nombre d'avis recalculés (avis publiés seulement, arrondi à 0,1)                                                                                                                 | `computeProviderRating`                                                                 | `review.ts`              | ✅ lot 6 |
| 9   | Remboursement selon la politique copiée dans la réservation et les jours restants                                                                                                                | `computeCancellationRefund`, `describeCancellationPolicy`, `CANCELLATION_POLICIES`      | `cancellation.ts`        | ✅ lot 1 |

## Autres fonctions métier

| Fonction                                                                                                        | Rôle                                                        | Fichier              |
| --------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- | -------------------- |
| `computePriceFrom`, `minimumOfferingPrice`                                                                      | Prix « à partir de » (par personne × invités minimum)       | `offering.ts`        |
| `computeQuoteTotal`, `computeDepositAmount`, `isQuoteExpired`, `effectiveQuoteStatus`, `nextQuoteVersion`       | Calculs de devis                                            | `quote.ts`           |
| `computeQuoteRequestExpiresAt`, `shouldExpireQuoteRequest`, `canChangeQuoteRequestStatus`, `isQuoteRequestOpen` | Cycle de vie des demandes (expiration à 7 jours)            | `quoteRequest.ts`    |
| `isProviderPublic`                                                                                              | Seuls les profils `published` sont visibles et contactables | `providerProfile.ts` |

## Politiques d'annulation (validées par Mouss le 22/11/2026)

| Politique            | 100 % remboursé si annulé au moins… | 50 % si au moins… | Sinon |
| -------------------- | ----------------------------------- | ----------------- | ----- |
| Souple (`flexible`)  | 7 jours avant                       | 2 jours avant     | 0 %   |
| Modérée (`moderate`) | 30 jours avant                      | 14 jours avant    | 0 %   |
| Stricte (`strict`)   | 60 jours avant                      | 30 jours avant    | 0 %   |

Si c'est le prestataire (ou l'admin) qui annule : 100 % remboursé. En mode `offline`, ces chiffres servent
seulement à **afficher** les conditions.

## Masquage des coordonnées (règle n° 7)

Masqués : emails classiques, emails « déguisés » (`at`, `arobase`, `dot`, `point`), et toute suite de
**9 chiffres ou plus** (séparateurs espace, point, tiret, slash ; indicatif `+33`/`0033` accepté).
Les dates (`12/06/2027`), prix et codes postaux ne sont pas touchés. Ce n'est pas infaillible :
le bouton « Signaler » complète le dispositif.

## Précisions ajoutées au lot 4

- **Expiration à 7 jours** : seule une demande `pending` expire. Si le prestataire écrit dans la conversation (une
  question, par exemple), le délai repart pour 7 jours : il est actif, la demande ne doit pas expirer sous ses yeux.
- **Conversation fermée** quand la demande est déclinée, expirée ou annulée : plus d'envoi possible (409).
- **Messages système** (« Demande déclinée… », « Demande annulée… ») : comptés comme non lus des deux côtés, jamais masqués.

## Précisions ajoutées au lot 5

- **Accepter un devis** (`canAcceptQuote`) : seulement le client, sur un devis `sent`, encore valable (`validUntil`),
  demande `quoted`, et si la date est toujours libre. `acceptQuote` est pure : elle calcule la réservation, la date
  bloquée, les versions mises à jour et le message système ; le serveur les enregistre ensemble.
- **Nouvelle version de devis** : la version précédente encore `sent` passe en `superseded`. Le total est toujours
  recalculé côté serveur.
- **Refus d'un devis par le client** : le devis passe en `declined`, la demande reste `quoted` (le prestataire peut
  proposer une nouvelle version).
- **Annulation d'une réservation** : possible jusqu'à la veille, par le client ou le prestataire ; la date est libérée et
  un message système affiche le remboursement prévu sur l'acompte (règle n° 9, mode `offline` : affichage seulement).
- **Fin de prestation** : `confirmed` → `completed` le lendemain de la date (vérifié à chaque lecture, comme l'expiration).

## Précisions ajoutées au lot 6

- **Une seule fonction pour le bouton et le serveur** : `canReviewBooking` décide d'afficher « Laisser un avis » ET
  d'accepter `POST /reviews` (403 si ce n'est pas sa réservation, 409 si pas terminée ou déjà notée).
- **Recalcul de la note** (règle n° 8) à chaque avis créé ; un avis masqué par la modération (lot 8) sortira du calcul.
- **Sous-notes** : facultatives, mais les trois ensemble (le schéma de l'API les attend groupées).
- **Réponse du prestataire** : une seule, publique, non modifiable (409 `already_replied`). Pas de réponse sur un avis masqué.

## Précisions ajoutées au lot 7

- **Créer son profil prestataire** (règle n° 1) : réservé à un compte prestataire (V2-1a, 09/12/2026 : on ne
  « devient » plus prestataire depuis un compte client, refus 403 `provider_account_only`). Un deuxième appel renvoie
  le profil existant.
- **Envoi en validation** (règle n° 2) : `canSubmitProfileForReview` côté serveur (422 `incomplete_profile` avec la
  liste de ce qui manque, 409 si le statut ne le permet pas) ; `getMissingProfileRequirements` affiche la checklist.
- **Pause** : seulement `published` ↔ `paused` (`canChangeProviderStatus`). Un profil en pause sort de la recherche ;
  ses réservations en cours ne changent pas.
- **Adresse publique** (`slug`) : suit le nom commercial tant que le profil est un brouillon, figée ensuite
  (pour ne pas casser les liens déjà partagés).

## Précisions ajoutées au lot 8 (modération)

- **Décisions sur un profil** : seulement depuis `pending_review` (`canChangeProviderStatus`). Corrections et refus
  exigent un motif (10 caractères minimum), copié dans `rejectionReason` et visible par le prestataire.
  Le badge « Pro vérifié » ne s'active que si le profil a un SIRET.
- **Signalements** : un signalement traité ne se retraite pas (409). « Masquer » dépend de la cible (avis masqué,
  message remplacé, photo retirée, profil ou compte suspendu).
- **Suspension** : un compte non `active` ne peut plus se connecter (`currentUser` l'ignore, la connexion de démo
  renvoie 403) et son profil `published` passe en `suspended`.
- **Journal** : toute action d'admin écrit une `ModerationAction`.

## Précisions ajoutées au lot 9 (compte et RGPD)

- **Suppression du compte = anonymisation**, pas effacement des lignes (`DELETE /api/me`) : prénom « Utilisateur »,
  nom « supprimé », email `supprime-<id>@wenzee.invalid`, statut `deleted`, téléphone et photo retirés. Les avis et
  messages restent (l'historique des autres utilisateurs reste cohérent) mais ne désignent plus personne.
- Refusée (409 `upcoming_bookings`) tant qu'il reste une réservation **confirmée à venir**, côté client ou prestataire.
  Un compte admin ne se supprime pas depuis l'application (422).
- Les demandes encore ouvertes (`pending`, `quoted`) sont annulées ; le profil prestataire passe `suspended`,
  sa présentation, son SIRET et ses photos sont effacés.
- L'email ne se modifie pas depuis « Mon compte » au MVP (il servira d'identifiant avec Supabase, lot 10).
- Choix à valider avec le juriste : voir `questions-ouvertes.md` n° 7.

## Planificateur d'événements (27/11/2026)

Fonctions dans `rules/event.ts` (testées dans `event.test.ts`) :

- `computeEventProviderStatus` : le statut d'un prestataire dans un événement n'est **pas stocké**, il vient de
  sa demande de devis : aucune → « Ajouté » ; `pending` → « Devis demandé » ; `quoted` → « Devis reçu » (ou
  « Retenu » si le client l'a retenu) ; `accepted` → « Réservé » ; `declined` / `expired` / `cancelled` → « Sans suite ».
- `computeEventStatus` : « Passé » après la date ; « Devis en cours » si des devis sont demandés et qu'aucun
  prestataire n'est seulement « Ajouté » ; sinon « En préparation ». `countEventProviders` : les 4 indicateurs.
- `canRequestEventQuote` : on demande un devis à un prestataire « Ajouté », ou de nouveau après « Sans suite ».
  L'envoi passe par `canSendQuoteRequest` (règles n° 3 et 4) : chaque refus est rendu au client.
- `canRetainEventProvider` : retenir seulement après un devis reçu (pas déjà accepté). **Retenir n'est pas
  réserver** : aucune réservation, aucune indisponibilité n'est créée.
- `isValidEventDate` : aujourd'hui ou plus tard (une date déjà passée peut rester en modification).
- `toQuoteEventType`, `budgetRangeOf`, `buildEventQuoteMessage` : la demande envoyée (type, fourchette en centimes,
  message de 20 caractères minimum, sinon présentation automatique de l'événement).
- Supprimer un événement est « doux » (`deletedAt`, restaurable) et ne touche pas aux demandes déjà envoyées.

## Événements : budget exact et prestations souhaitées (refonte, PR 1, 10/12/2026)

- `budgetAmount` : le budget **exact**, en centimes, entier de 0 à 10 000 000 (100 000 €), ou `null`
  (« Je ne sais pas encore »). **Privé** : seul le client le lit (table `events` et vue `my_events`, RLS inchangée).
  Les prestataires ne voient que la fourchette `budget` (décision n° 58).
- `budgetRangeFromAmount` : la fourchette est **déduite** du montant (borne basse comprise : 1 000 € → « 1 000 –
  3 000 € » ; `null` → « undecided »). Le serveur l'impose aussi (trigger `check_event_budget_groups`) : avec un
  montant, la fourchette envoyée est ignorée. Les demandes de devis gardent les bornes de la fourchette.
- `resolveEventBudget` (création, modification) : sans montant envoyé (ancienne app), on garde l'ancien s'il colle à
  la fourchette choisie, sinon on l'efface (question n° 82).
- `desiredGroups` : les familles souhaitées (catégories **sans parent**, mêmes ids que `providerGroupId`), au moins
  une, sans doublon ; sinon 400 `invalid_input`. Absentes à la création → `suggestedGroups(type)` :
  mariage = lieux, traiteur, musique, déco, photo, mode, beauté ; soirée = lieux, traiteur, musique, déco ;
  baptême = lieux, traiteur, déco, photo ; anniversaire = traiteur, musique, déco ; conférence = lieux, traiteur,
  services, photo ; autre = lieux, traiteur.
- `computeEventBudget` : `committed` = somme des derniers devis **acceptés** des prestataires de l'événement (sauf
  réservation annulée) et des dépenses ajoutées à la main (`manualExpenses`, 25/12/2026) ;
  `remaining = total − committed` (négatif si dépassement, `overBudget`) ; `percent` arrondi. Sans total : seulement
  l'engagé. Total à 0 € : 0 %, ou 100 % (dépassé) dès qu'un devis est accepté. `pending` (PR 3) = somme des
  derniers devis **envoyés** pas encore acceptés (« Devis reçus ») : affichée à part, **jamais** comptée dans l'engagé.
- `eventBudgetLineState` (onglet Budget) : devis accepté → `committed` (« Engagé ») ; devis envoyé → `quoted`
  (« Devis reçu ») ; demande sans devis → `waiting` (« En attente ») ; sinon pas de ligne (pas contacté, devis
  refusé ou expiré).
- `groupsToFind` (« À trouver ») : les `desiredGroups` sans aucun prestataire de cette famille dans l'événement, dans
  l'ordre du catalogue..
- `ringGeometry(percent, size, strokeWidth)` : centre, rayon `(size − strokeWidth) / 2`, circonférence, et
  `dashOffset = circonférence × (1 − min(percent, 100) / 100)` ; `null` ou négatif = anneau vide.

## Comparer les devis (25/12/2026)

Règles pures : `rules/quoteComparison.ts`.

- **Même métier** (`groupEventQuotes`) : la première sous-catégorie du prestataire, pas la famille. Un devis refusé, remplacé ou
  accepté n'y est plus. Du moins cher au plus cher, les expirés à la fin. Proposé dès 2 devis, dont un encore valable.
- **« Le moins cher », « Le mieux noté »** (`quoteHighlights`) : parmi les devis valables, s'il y en a au moins 2. Rien en cas
  d'égalité (à note égale, le plus d'avis l'emporte).
- **Devis expiré** (`effectiveQuoteStatus`) : `sent` en base, mais montré `expired` dès le lendemain de `validUntil` (jour UTC,
  comme le serveur). Il ne compte plus dans les devis reçus du budget. « Plus que N jours » dès 7 jours.
- **Refuser les autres** (`declineOtherQuotes`) : proposé après une réservation, jamais automatique. Tout ou rien (404 si un devis
  n'est pas au client) ; un devis qui n'attend plus de réponse est ignoré. La demande reste ouverte, comme après un refus simple.
- **Annulation** (`cancellationDeadlines`) : les tranches en dates, sans celles déjà passées.

## Checklist d'un événement (25/12/2026)

Règles pures : `rules/eventChecklist.ts` et `rules/eventChecklistTemplates.ts`. Serveur : fonctions SQL de
`20261229100000_checklist_evenement.sql` et `mocks/handlers/eventChecklist.ts`. **Privée** à l'organisateur.

- **Liste proposée** (`buildChecklist`) : selon le type d'événement et, pour un mariage, les moments prévus. On la commence
  une seule fois (409 `checklist_already_started`), ou on part d'une liste vide. 100 tâches maximum.
- **La date de l'événement change** (`planTaskShift`) : chaque tâche avec un délai conseillé est recalculée sur la nouvelle
  date (délai déjà passé : « Dès que possible »), faites comprises. Une date choisie par le client ne bouge jamais ; la base
  le vérifie aussi. Le client peut garder les anciennes dates : on ne le redemande qu'au prochain changement.
- **Modifier une tâche** (`taskFormSchema`) : le délai conseillé n'est gardé que si la date ne change pas. Une date choisie par
  le client est donc reconnaissable (pas de délai) et ne bougera pas toute seule. « Cette semaine » = dimanche.
- **Date conseillée** = date de l'événement moins un délai (« 3m », « 2w »). Délai déjà passé à la création : pas de date,
  la tâche est « Dès que possible ». Le délai est retiré quand le client choisit sa propre date.
- **Cochée toute seule** (`taskAutoReason`) : budget exact fixé, au moins un invité, ou un prestataire **réservé** dans la
  bonne catégorie (un devis reçu ne suffit pas). Réservation annulée : elle se décoche.
- **Le choix du client l'emporte** (`done`). S'il dit la même chose que les faits, il n'est pas enregistré
  (`taskDoneChoice`) : une case cochée puis décochée par erreur se cochera encore toute seule.
- **À faire maintenant** (`urgent`, la pastille de l'onglet) = en retard + dès que possible + dans les 7 jours.
- **Progression** = tâches faites / toutes les tâches, sans pondération (D4).
- **Clés des tâches** (`CHECKLIST_TASKS`) : enregistrées en base, ne jamais en renommer une.
- **Rappel du lundi** (`queue_weekly_task_emails`) : un e-mail par client et par semaine, le lundi à 8 h à Paris, avec les tâches
  `urgent` de ses événements à venir (5 montrées par événement). Rien à faire : pas d'e-mail. Allumé par défaut
  (`notificationPrefs.checklist`, absent = allumé).
- **Changer ce qui coche une tâche** (`auto`) : le faire aussi dans `event_task_auto_done` (SQL) ; un test compare les deux.

## Budget détaillé d'un événement (25/12/2026)

Règles pures : `rules/eventFinances.ts`. Serveur : fonctions SQL de `20261228100000_budget_evenement.sql` et
`mocks/handlers/eventFinances.ts`. **Privé** à l'organisateur, comme le montant exact (décision n° 58).

- **Trois montants à ne pas confondre** : devis **reçu** (jamais une dépense), **engagé** (réservations non annulées +
  dépenses ajoutées à la main), **payé** (ce que le client a noté ; Wenzee n'encaisse rien).
- **Reste du budget** = total − engagé (négatif en cas de dépassement). **Reste à payer** = somme, dépense par dépense, du
  montant moins ses paiements : l'acompte versé à l'un ne paie pas l'autre.
- **Jauge du total** (`budgetLevel`) : orange dès 80 %, rouge au-delà de 100 %. **Poste** : rouge seulement si l'engagé
  dépasse le montant prévu, jamais orange.
- **Postes** : familles souhaitées ou utilisées, puis postes du client, puis « Autre ». Un prestataire va dans la famille de sa
  première catégorie (`providerGroupId`). Retirer un poste du client envoie ses dépenses dans « Autre ».
- **« Si tu l'acceptes »** (`projectQuote`) : engagé + montant du devis, comparé au total et au montant prévu du poste. Rien n'est
  enregistré.
- **« Pas encore réparti »** = total − montants prévus (négatif si trop réparti).
- **Dépense issue d'une réservation** : montant figé, le client note seulement ses paiements.
- **À payer** : l'acompte du devis (dès maintenant), puis le solde, attendu au plus tard le jour de l'événement ; une dépense
  ajoutée à la main suit sa date, si elle en a une.
- **Paiement** : refusé au-delà du reste à payer (422 `payment_too_high`) ou dans le futur (422 `payment_in_future`). Une dépense
  ne descend pas sous ce qui est déjà payé (422 `amount_below_paid`).
- **Réservation annulée** : elle sort de l'engagé et du reste à payer ; ses paiements restent comptés dans « payé »
  (`cancelled`) jusqu'à ce que le client les retire.
- Limites : 30 postes, 200 dépenses et 500 paiements par événement.

## Période d'un événement et budget du résumé (« Mes événements », 11/12/2026)

- `eventPeriod(date, today)` : `ongoing` (« En cours ») le jour même, `past` (« Passé ») avant aujourd'hui,
  `upcoming` (« À venir ») après ; jours ISO en UTC, `today` passé en paramètre. Libellés : `EVENT_PERIOD_LABELS`.
  Ne remplace pas `computeEventStatus` : un événement du jour est « En cours » mais reste « En préparation ».
- `EventSummary.budget = { total, committed }` (centimes) : `summarizeEventBudget`, c'est-à-dire `total` et
  `committed` de `computeEventBudget` (seuls les devis **acceptés** sont engagés). Budget exact privé : seulement
  dans les vues du client.
- `budgetPercent(total, committed)` : la part engagée, arrondie, au-delà de 100 si dépassement ; budget de 0 €,
  100 % dès qu'un montant est engagé. Carte du site (PR B) : barre orange, verte à 100 %, rouge « Dépassé » si
  `committed > total` ; pas de barre pour un événement passé (« Budget final » si `committed > 0`).
- Liste du site : filtres par période (`?filtre=a-venir|en-cours|passes`), recherche sans accents ni majuscules
  sur le nom et la ville (les nombres des puces en tiennent compte), ordre en cours → à venir (plus proche
  d'abord) → passés (plus récent d'abord) : `packages/common/src/utils/eventList.ts`.

## Parcours « Créer un événement » en 5 étapes (site, refonte PR 2, 10/12/2026)

`utils/eventForm.ts` (partagé) : `validateEventFlowStep` valide une étape (1 Type ; 2 nom, date, ville, code postal ;
3 invités, 1 à 5 000 ; 4 budget exact facultatif, 0 à 100 000 € ; 5 au moins une prestation), avec les messages du
schéma et la même règle de date que l'API, sur le site et dans l'app.

- On ne saute pas une étape incomplète (`?etape=` dans l'adresse) ; le récapitulatif est l'étape 6.
- Changer d'étape remplace l'adresse (une seule entrée dans l'historique) ; une fois enregistré, le parcours est
  remplacé par la page d'arrivée, ou on revient d'un pas s'il a été ouvert depuis elle (11/12/2026).
- Le montant est saisi en euros (`draftBudgetAmount` → centimes) ; vide = « Je ne sais pas encore » = `null`.
- Un ancien événement sans montant mais avec une fourchette la garde tant que l'étape Budget n'est pas touchée.
- Prestations pré-cochées avec `suggestedGroups(type)` ; changer de type les remplace seulement si elles n'ont pas été
  choisies à la main. Le nom proposé (`SUGGESTED_EVENT_NAMES`) suit la même règle.

## Recherche « pour un événement » (site, 10/12/2026)

- Adresse : `/recherche?evenement=<id>` + les filtres habituels (`categorie`, `ville`, `date`, mêmes noms que
  `filtersFromParams` / `paramsFromFilters`). `evenement` n'est **pas un filtre** : il ne change pas les résultats,
  il ajoute un bandeau « Pour : … » et un bouton « Ajouter » (un clic) sur chaque carte. On construit toujours
  l'adresse avec `eventSearchUrl(event, groupSlug?)` : ville et date de l'événement (seulement les prestataires
  disponibles ce jour-là, règle n° 3), et la famille si on la donne.
- Le contexte est gardé à chaque changement de filtre (et « Effacer les filtres ») ; seule la croix du bandeau le
  retire. Une fiche ouverte depuis une carte le garde (`/prestataires/<slug>?evenement=<id>`) : « Ajouter à
  <événement> » en un clic, « Autre événement… » pour la fenêtre habituelle.
- Contexte **ignoré sans erreur** (la recherche marche normalement) : visiteur non connecté, compte prestataire,
  événement introuvable, supprimé ou d'un autre compte (le serveur répond 404).
- `/evenements/:id/ajouter` n'est plus une page : redirection vers `eventSearchUrl(event, categorie)`.

## Publier un besoin (24/12/2026)

`rules/eventNeed.ts`, et les mêmes règles en SQL (`20261225100000_besoins_evenement.sql`,
`20261227100000_besoin_pourvu.sql`).

- **Qui voit un besoin** (`canSeeNeed`) : un prestataire publié, de la même sous-catégorie, qui va jusqu'à l'événement
  (`coversEvent` : même ville, ou événement dans son rayon ; sans coordonnées d'un côté, même département). La liste
  retire aussi ceux qui ne sont pas libres ce jour-là. Pour les autres, le besoin « n'existe pas » (404).
- **Ce qu'il voit** : titre, description, type et date de l'événement, ville, distance, fourchette d'invités
  (`guestRangeOf`), « Prénom N. », budget du besoin si le client le montre. Jamais le nom complet, le code postal, le
  nombre exact d'invités ni le budget de l'événement.
- **Ouvert** (`isNeedOpen`) : non fermé, date limite et événement pas passés, événement non supprimé.
- **Publier** (`canPublishNeed`) : date limite entre aujourd'hui et le jour de l'événement, 10 besoins ouverts au plus.
- **Se proposer** (`canSendProposal`) : une seule proposition par besoin (renvoi possible si on l'a retirée, pas si elle est
  déclinée), libre à la date, 25 propositions par besoin et 10 par jour au plus.
- **Pourvu** (`filledNeedId`) : le client accepte le devis d'un prestataire qui s'était proposé. Si ce prestataire s'était
  proposé pour plusieurs besoins de l'événement, on ne devine pas lequel : le client ferme lui-même. Un besoin pourvu ne se
  rouvre pas, même si la réservation est annulée ensuite.
- **Prévenir** : nouveau besoin → les prestataires concernés et libres (5 e-mails par personne sur 24 h au plus, sans le texte
  du client) ; première proposition d'un prestataire → le client ; besoin pourvu → les autres prestataires en attente.
- Changer la ville de l'événement efface les coordonnées de ses besoins. Supprimer son compte efface ses besoins et ses
  propositions.

## Comptes séparés client / prestataire (V2-1a, 09/12/2026)

Un compte est **client OU prestataire**, jamais les deux (`rules/accountType.ts` : `canAccessClientArea`,
`canAccessProArea`, `canAccessAdminArea`). Le serveur refuse (403) ce qui est réservé à l'autre type, dans les mocks
comme dans Supabase (triggers de la migration `20261209120000_comptes_separes.sql`) :

- compte prestataire : pas de demande de devis, pas d'événement (créer, modifier, y ajouter un
  prestataire, demander les devis), pas de favori → `client_account_only` ;
- compte client : pas de profil prestataire → `provider_account_only`.

Les lectures (mes favoris, mes événements) ne sont pas refusées : la liste est vide. La recherche et les fiches
restent publiques (question n° 76).

## Messagerie : actions sur plusieurs conversations (10/12/2026)

Bouton « ⋮ » de la liste des messages → « Choisir des discussions » (écran de la PR 2), puis une action sur les
conversations cochées. Serveur : fonction SQL `update_my_conversations(p_ids, p_action)` et table
`conversation_states` (migration `20261210100000_actions_conversations.sql`) ; faux serveur :
`applyConversationAction` et voisines dans `mocks/conversations.ts`, route `POST /api/conversations/actions` ; client :
`updateConversations(ids, action)`, hook `useUpdateConversations`. Mêmes scénarios de contrat sur les deux
(`requests.contract.ts`, « mode sélection »).

- **Seulement pour moi.** Une conversation est partagée entre le client et le prestataire : chaque action est rangée
  dans un état **par participant** (`conversation_states` : `archived_at`, `deleted_at`, `marked_unread`). L'autre
  personne ne voit aucun changement. La demande de devis, les devis et la réservation liés ne changent pas.
- **Tout ou rien** : si une seule des conversations n'est pas à moi, rien ne change (404 `conversation_not_found`).
  Action inconnue ou liste vide : 400 `invalid_input`. Sans session : 401.
- **Lu** (`read`) : comme ouvrir la conversation (`mark_conversation_read`) : mes non-lus à 0, les messages reçus
  marqués lus.
- **Non lu** (`unread`) : la conversation compte pour **au moins 1** non-lu pour moi (pastille, filtre « Non lus »),
  jusqu'à ce que je l'ouvre ou la marque lue. _Par défaut_ : un indicateur `marked_unread`, le vrai compteur de
  messages n'est pas touché (question n° 81).
- **Archiver** (`archive`) / **Désarchiver** (`unarchive`) : `archived` dans le résumé (`ConversationSummary`) ; le site
  la sortira de « Toutes » pour la ranger dans « Archivées ». _Par défaut_ : elle se **désarchive toute seule** quand
  l'autre personne écrit (trigger `messages_unarchive_conversation` ; mon propre message ne la désarchive pas).
- **Supprimer** (`delete`) : elle disparaît de ma liste, mes non-lus repartent à 0 (sans marquer les messages « lus »
  pour l'autre). _Par défaut_ : elle **réapparaît** dès qu'un message plus récent arrive (la liste compare
  `last_message_at` et `deleted_at`), avec **seulement les messages d'après** la suppression. Les messages ne sont
  **jamais effacés** en base : l'admin et la modération les voient toujours.
- Ouvrir une conversation (ou « Lu ») retire « non lue ». « Supprimer » retire aussi « archivée » et « non lue ».
- **Écran du site** (PR 2, 10/12/2026) : le filtre « Archivées » (dernière pastille, `?filtre=archivees`) montre les
  archivées, qui sortent de tous les autres filtres et du nombre de « Non lus ». La sélection ne porte que sur les
  conversations affichées (filtre et recherche). Sur ordinateur, « Non lu », « Archiver », « Désarchiver » ou « Supprimer »
  sur la conversation ouverte ferme son fil (sinon il la remarquerait aussitôt comme lue).
