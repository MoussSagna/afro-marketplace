# V2 : organiser son événement, site façon app, comptes client / prestataire séparés

Note de vision, 6 décembre 2026. **Rien n'est codé.** Cette V2 vient **après le back-end Supabase** (S0 → S12,
voir [`conception/5-back-end-supabase.md`](conception/5-back-end-supabase.md)) et le lancement bêta.

Source : la demande de Mouss du 06/12/2026, inspirée de l'application **Naya** ([nayaapp.fr](https://nayaapp.fr/)).
Le site de Naya est une application JavaScript dont le contenu n'a pas pu être lu par nos outils : cette note suit donc
**la description de Mouss**, pas une analyse détaillée de Naya. À compléter avec des captures si Mouss en fait.

Elle complète la première idée V2, les **événements publics** (un organisateur publie ses besoins, les prestataires
candidatent), cadrée le 29/11/2026 dans `/mnt/project-files/v2-evenements-publics/note-de-cadrage.md` (fichiers du
projet). Les deux s'appuient sur le **planificateur d'événements** qui existe déjà (`packages/common/src/schemas/event.ts`,
`rules/event.ts`) : la page d'un événement devient le centre de l'organisation.

---

## 1. L'idée en bref

1. **Le site web ressemble à l'app mobile** : on arrive directement sur la recherche, et on a toujours sous la main son
   profil et ses événements.
2. **Un événement Wenzee sert à tout organiser**, pas seulement à trouver des prestataires : la liste des invités, une
   checklist, un **budget** suivi avec des jauges, et un lien d'invitation à envoyer pour que les gens confirment (oui / non).
3. **Deux expériences séparées** : un compte est soit client, soit prestataire, et ne voit que son côté (§ 8).

Pourquoi c'est intéressant pour Wenzee : le client revient dans l'app pendant toute la préparation (pas seulement le
jour où il cherche un traiteur), et chaque lien d'invitation envoyé sur WhatsApp fait découvrir Wenzee aux invités.

---

## 2. Le site refait sur le modèle de l'app mobile

Aujourd'hui, le site a une page d'accueil « vitrine » (bannière, catégories, prestataires à la une, « Comment ça
marche ») et une barre de navigation en haut. L'app mobile, elle, ouvre directement sur la **Recherche** et a une barre
d'onglets : Recherche, Favoris, Événements, Messages, Profil.

Cible V2 pour le site (navigation des comptes **client** ; celle des prestataires est au § 8) :

| App mobile (aujourd'hui) | Site V2                                                                                                                   |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Onglet Recherche (`/`)   | `/` = la recherche (pilule « Quoi / Où / Quand / Invités », rangées, résultats)                                           |
| Onglet Favoris           | `/favoris` (existe déjà)                                                                                                  |
| Onglet Événements        | `/evenements` : mes événements, puis la page d'un événement avec ses onglets (§ 3)                                        |
| Onglet Messages          | `/messages`                                                                                                               |
| Onglet Profil            | `/mon-compte`                                                                                                             |
| Barre d'onglets en bas   | Sur ordinateur : barre latérale ou barre du haut avec les mêmes 5 entrées. Sur téléphone : la même barre en bas que l'app |

Idée directrice : **mêmes écrans, mêmes mots, même ordre** sur le site et l'app. Le code partagé (`@afro/common` :
schémas, client API, hooks, traductions) ne bouge pas ; seule la mise en page du site change.

Page d'accueil (question n° 48, tranchée le 06/12/2026) : l'accueil vitrine est remplacé par un **feed de découverte**
pour tout le monde (recherche, filtres, grille de photos façon Pinterest). Reste à décider (question n° 49) : faut-il une
maquette avant de coder les autres écrans.

---

## 3. La page d'un événement

Aujourd'hui, un événement contient : type, nom, date, ville, nombre d'invités, budget, description, et la liste des
**prestataires** (ajoutés, devis demandé, devis reçu, retenus).

En V2, la page d'un événement a des **onglets** :

| Onglet           | Contenu                                                                 | Existe ? |
| ---------------- | ----------------------------------------------------------------------- | -------- |
| **Prestataires** | Ce qui existe déjà (ajouter, demander des devis, retenir)               | Oui      |
| **Invités**      | La liste des invités et leurs réponses (§ 4)                            | Non      |
| **Checklist**    | Les choses à faire avant le jour J (§ 5)                                | Non      |
| **Budget**       | Budget total, engagé, reste, dépassement, jauges circulaires (§ 6)      | Non      |
| **Inviter**      | Le lien d'invitation à copier ou partager (WhatsApp, SMS, e-mail) (§ 7) | Non      |

Pistes pour plus tard, vues dans ce genre d'appli : plan de table, rappels.
Pas dans cette V2.

---

## 4. La liste des invités

> **17/12/2026 : avancée en V1.** La liste d'invités tenue par l'organisateur (sans lien d'invitation) est en cours :
> modèle réel `schemas/eventGuest.ts` (prénom + nom, réponse `pending | confirmed | declined`, groupe,
> accompagnants, enfants), table `event_guests`, voir `avancement.md` et la question n° 113. Le lien d'invitation et
> la réponse par l'invité lui-même (§ 7) restent pour plus tard ; le modèle ci-dessous était la première idée.

L'organisateur peut **ajouter des invités à la main** (un nom, et si besoin un téléphone ou un e-mail) ou les laisser
**s'inscrire eux-mêmes** par le lien d'invitation (§ 7).

Chaque invité a une **réponse** :

| Réponse    | Affichage dans la liste                                                            |
| ---------- | ---------------------------------------------------------------------------------- |
| En attente | Nom normal, pastille « En attente »                                                |
| **Oui**    | Nom normal, pastille verte « Présent »                                             |
| **Non**    | **Nom barré**, et son commentaire s'il en a laissé un (« Je suis en déplacement ») |

En haut de l'onglet : des compteurs (« 42 présents · 5 absents · 12 en attente ») et des filtres par réponse.

### Proposition de modèle de données (à valider au moment du lot)

```ts
// packages/common/src/schemas/eventGuest.ts (futur)
eventGuestSchema = z.object({
  id: idSchema,
  eventId: idSchema,
  name: z.string().min(1),
  phone: z.string().optional(), // jamais montré aux autres invités
  email: z.email().optional(),
  rsvp: z.enum(['pending', 'yes', 'no']),
  comment: z.string().max(280).optional(), // surtout quand rsvp = 'no', toujours facultatif
  source: z.enum(['added_by_organizer', 'invite_link']),
  respondedAt: z.iso.datetime().optional(), // UTC
  createdAt: z.iso.datetime(),
});
```

Table Supabase `event_guests`, lisible et modifiable **seulement par l'organisateur** (RLS), sauf la réponse d'un
invité, qui passe par une fonction dédiée (§ 7).

---

## 5. La checklist

Une liste de tâches simples, propre à chaque événement : « Réserver la salle », « Envoyer les invitations »,
« Confirmer le traiteur »…

- Ajouter, cocher / décocher, renommer, supprimer, réordonner.
- Une date limite facultative par tâche (« avant le 15/03 »).
- Une barre de progression (« 7 / 12 faites »).
- Idée : une **checklist de départ** proposée selon le type d'événement (mariage, anniversaire, baptême…), que
  l'organisateur modifie librement (question n° 52).
- Idée liée aux prestataires : cocher automatiquement « Trouver un traiteur » quand un traiteur est retenu (plus tard).

```ts
// packages/common/src/schemas/eventChecklist.ts (futur)
eventChecklistItemSchema = z.object({
  id: idSchema,
  eventId: idSchema,
  label: z.string().min(1).max(120),
  done: z.boolean(),
  dueDate: z.iso.date().optional(),
  position: z.number().int().nonnegative(),
});
```

---

## 6. Le budget de l'événement

Demande de Mouss (06/12/2026) : le client donne **le budget total** de son événement (par exemple 50 000 €) et voit
dans son tableau de bord **combien il a déjà engagé, combien il lui reste**, et s'il **dépasse**.

Aujourd'hui, l'événement n'a qu'un **budget indicatif en fourchettes** (`eventBudgetSchema` : « moins de 1 000 € »,
« 1 000 à 3 000 € »…), envoyé aux prestataires. Il faut un **montant exact**, en centimes comme tous les montants.

### Ce que voit le client

Un nouvel onglet **Budget** dans la page de l'événement, et un résumé dans son tableau de bord :

- Une **jauge circulaire** (anneau de progression) : « 32 500 € engagés sur 50 000 € », avec le pourcentage au centre.
  Verte jusqu'à 80 %, orange de 80 à 100 %, **rouge au-delà** avec « Dépassement de 2 300 € ».
- Le **reste à dépenser** en gros chiffre.
- Une **répartition par poste** (traiteur, déco, musique, salle, tenues…) : une petite jauge par poste, avec le budget
  prévu et ce qui est dépensé. Le client peut fixer un montant par poste (« Traiteur : 15 000 € ») ou ne rien fixer.
- La liste des **dépenses**, chacune avec son statut : **estimée** (devis reçu), **engagée** (devis accepté),
  **payée**.

### D'où viennent les dépenses

1. **Automatiquement, depuis Wenzee** : un devis **accepté** d'un prestataire de l'événement devient une dépense
   engagée de son montant, rangée dans le poste de sa catégorie. Un devis **reçu** mais pas encore accepté peut
   s'afficher en « estimé » (en pointillé sur la jauge) pour voir « si j'accepte ce devis, est-ce que je dépasse ? ».
2. **À la main** : tout ce qui ne passe pas par Wenzee (la salle, les alliances, un prestataire hors plateforme). Le
   client saisit un libellé, un poste, un montant, et coche « payé » s'il veut.

Le paiement restant **hors plateforme** au début (décision du MVP), « payé » est une case que le client coche
lui-même, pas un vrai paiement.

### Proposition de modèle de données (à valider au moment du lot)

```ts
// Sur Event (futur) : le budget exact, à côté de la fourchette actuelle
budgetTotal: (amountInCentsSchema.optional(),
  // packages/common/src/schemas/eventBudget.ts (futur)
  (eventBudgetCategorySchema = z.object({
    id: idSchema,
    eventId: idSchema,
    label: z.string().min(1).max(60), // « Traiteur », « Salle »…
    plannedAmount: amountInCentsSchema.optional(),
  })));

eventExpenseSchema = z.object({
  id: idSchema,
  eventId: idSchema,
  budgetCategoryId: idSchema.optional(),
  label: z.string().min(1).max(120),
  amount: amountInCentsSchema,
  status: z.enum(['estimated', 'committed', 'paid']),
  quoteId: idSchema.optional(), // rempli quand la dépense vient d'un devis Wenzee
  createdAt: z.iso.datetime(),
});
```

Les totaux (engagé, reste, dépassement, pourcentage) ne sont **pas stockés** : une fonction pure de `rules/`
(`summarizeEventBudget`) les calcule, testée à part, et le site comme l'app l'utilisent.

**Décidé (Mouss, 06/12/2026)** : les prestataires ne voient **que la fourchette** ; le montant exact reste privé
au client (question n° 58 tranchée).

Question restante : n° 59.

---

## 7. Le lien d'invitation et la réponse des invités (RSVP)

« RSVP » = « répondez, s'il vous plaît » : l'invité dit s'il vient ou non.

### Le parcours

1. Dans l'onglet **Inviter**, l'organisateur copie le lien de l'événement (`https://…/invitation/<code>`) ou le
   partage directement (WhatsApp, SMS, e-mail, via le partage natif du téléphone).
2. L'invité ouvre le lien **sans avoir besoin d'un compte Wenzee**. Il voit une jolie page : nom de l'événement,
   date, ville, un mot de l'organisateur.
3. Il donne son **nom** et choisit :
   - **« Oui, je viens »** → il est **ajouté automatiquement** à la liste des invités de l'événement, marqué
     **Présent**.
   - **« Non, je ne peux pas »** → il est ajouté à la liste avec son **nom barré**. Un champ **commentaire
     facultatif** lui permet de dire pourquoi ; il peut aussi ne rien écrire.
4. L'organisateur voit la liste se remplir toute seule (et, plus tard, reçoit une notification).
5. L'invité peut **changer d'avis** tant que l'événement n'est pas passé (question n° 51).

### Règles proposées (à ajouter à `regles-metier.md` au moment du lot)

- Le lien contient un **code aléatoire long**, pas l'identifiant de l'événement : on ne peut pas deviner les liens
  des autres.
- L'organisateur peut **désactiver** ou **régénérer** le lien (l'ancien ne marche plus).
- Plus de réponses après la date de l'événement.
- La page d'invitation ne montre **ni la liste des invités, ni les prestataires, ni le budget**. L'adresse exacte est
  à trancher (question n° 50).
- Le commentaire est facultatif et limité (280 caractères) ; il n'est visible que par l'organisateur.
- Anti-abus : nombre de réponses limité par appareil / adresse IP, et l'organisateur peut supprimer une réponse.

### Technique (pour plus tard)

- Une page publique du site `/invitation/:code` (pas besoin de l'app pour répondre).
- Côté Supabase, l'invité n'a pas de compte : sa réponse passe par une **fonction SQL** (`respond_to_invitation(code,
name, rsvp, comment)`) qui vérifie le code et écrit dans `event_guests`, plutôt que d'ouvrir la table à tout le monde.
- Pour que l'invité puisse modifier sa réponse, on lui renvoie un **jeton de réponse** gardé dans son navigateur.

---

## 8. Deux expériences séparées : client OU prestataire

Décision de Mouss (06/12/2026) : **un compte est soit client, soit prestataire, jamais les deux.**

> **Avancement (09/12/2026)** : PR A faite (modèle et serveur : `User.accountType` + `isAdmin` à la place de
> `roles`, migration `20261209120000_comptes_separes.sql`, refus 403 côté serveur, choix à l'inscription dans l'API).
> PR B faite (site : gardes de routes selon le type, menus et pied de page sans liens vers l'autre côté, choix du
> type à l'inscription y compris Google, plus de « mode pro », fiche du prestataire en aperçu ; question n° 77).
> PR C faite le 23/12/2026 (app mobile : mêmes règles, question n° 123). Questions n° 55 à 57 tranchées avec les choix par défaut de Mouss ;
> choix techniques : questions n° 76 et 77.

- Un compte **prestataire** n'a accès qu'au côté prestataire : son tableau de bord, son profil public, ses demandes
  de devis reçues, ses devis, son agenda, ses messages. **Pas** de recherche de prestataires, pas de favoris, pas
  d'événements à organiser, pas de demande de devis.
- Un compte **client** n'a accès qu'au côté client : recherche, favoris, événements (invités, checklist, invitations),
  demandes de devis, messages. **Pas** d'espace pro.
- Le back-office admin reste à part (comptes admin).

**Ce que ça change par rapport à aujourd'hui** : le MVP a été conçu avec « un seul compte, deux rôles possibles »
(`User.roles`, un `ProviderProfile` ajouté au compte quand on « devient prestataire », bouton « mode pro » dans
l'app mobile ; voir [`produit.md`](produit.md) et la règle n° 4 de [`regles-metier.md`](regles-metier.md)). En V2 :

- **À l'inscription**, on choisit son type de compte (« Je cherche des prestataires » / « Je suis prestataire »).
  Le type ne change plus ensuite (ou seulement par le support, question n° 55).
- « Devenir prestataire » depuis un compte client et le bouton « mode pro » **disparaissent**.
- Le site et l'app affichent **deux navigations différentes** selon le type de compte : la navigation client du § 2,
  et une navigation pro (Tableau de bord, Demandes, Agenda, Messages, Profil).
- **Côté serveur (Supabase)**, la séparation est appliquée par les règles d'accès (RLS) et les fonctions, pas
  seulement en cachant des boutons : un compte prestataire qui appelle l'API de recherche ou de création
  d'événement reçoit un refus.
- La règle n° 4 (« pas de demande à soi-même ») devient automatiquement vraie.

Points à trancher : questions n° 55 à 57 (comptes existants à deux rôles, même e-mail pour deux comptes, ce que voit
un prestataire de la page publique des autres prestataires).

---

## 9. Piste V2 ou V3 : les événements culturels (battle, soirée, concert, gala)

**Spéculation, pour plus tard** (Mouss, 06/12/2026) : rien n'est décidé, voir la question n° 60.

Wenzee pense d'abord aux événements familiaux (mariage, baptême, anniversaire). Mais un **battle de danse**, une
soirée, un concert ou un gala ont les mêmes besoins : un DJ, des décorateurs, un traiteur, un MC. Ça rentre donc déjà
dans l'application : le planificateur accepte les types « Soirée », « Conférence » et « Autre »
(`plannedEventTypeSchema`).

Ce qui changerait pour ces événements :

- des **types d'événements** en plus (battle, concert, gala, festival) et des **checklists de départ** adaptées ;
- souvent un **public** et des **billets**, des **inscriptions** (danseurs, artistes) et un **jury**. C'est un autre
  produit (billetterie), à laisser de côté, comme le prévoit déjà la note sur les événements publics.

**Ce qui existe ailleurs** (recherche rapide du 06/12/2026, pas une étude complète) :

- **Applis pour organiser** (invités, réponses, budget, checklist) : Naya, [RushDay](https://apps.apple.com/app/rushday-party-event-planner/id6477700116)
  (anglais, 2,99 $ par mois) et beaucoup d'applis de mariage. Aucune ne trouve les prestataires : on les ajoute depuis
  ses contacts.
- **Plateformes pour trouver des prestataires** : Izifete (France), [Djaayz](https://www.abcsalles.com/mag/actualite/nouvelle-plateforme-faciliter-mise-relation-dj-fetes-arrive)
  (DJ seulement, annoncée en 2022), Mon Événement Privé, Evenzn. Elles trouvent mais n'organisent pas.
- **Côté afro** : de la billetterie (Afro-Meet) ou des associations (Dream Team Africa), sans prestataires.

**La place de Wenzee** : réunir les deux (organiser **et** trouver des prestataires afro au même endroit, les devis
acceptés remplissant le budget). Aucune appli trouvée ne le fait.

---

## 10. Découpage en petites PR (proposition)

Comme pour le MVP : une PR par lot, tests unitaires et fonctionnels, Playwright pour les parcours clés.

| Lot   | Contenu                                                                                                                                                                                                                                                           |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| V2-0  | Maquette du site façon app + écrans Invités / Checklist / Inviter / page d'invitation                                                                                                                                                                             |
| V2-1a | Comptes séparés client / prestataire : choix à l'inscription, RLS, retrait du « mode pro »                                                                                                                                                                        |
| V2-1  | Site : nouvelle navigation (5 entrées) et `/` = recherche. **Fait en partie (06/12/2026)** : navbar blanche (logo, Profil, Hamburger), onglets du bas sur téléphone, et `/` = feed de découverte (recherche, filtres, grille de photos ; question n° 48 tranchée) |
| V2-2  | Page événement en onglets (site + app), onglet Prestataires = l'existant                                                                                                                                                                                          |
| V2-3  | Checklist : schéma, table, API, onglet (site + app)                                                                                                                                                                                                               |
| V2-3b | Budget : montant exact, postes, dépenses, jauges circulaires (site + app)                                                                                                                                                                                         |
| V2-4  | Invités ajoutés à la main : schéma, table, API, onglet (site + app)                                                                                                                                                                                               |
| V2-5  | Lien d'invitation + page publique `/invitation/:code` + réponse oui / non / commentaire                                                                                                                                                                           |
| V2-6  | Notifications à l'organisateur quand un invité répond                                                                                                                                                                                                             |

Les questions ouvertes de cette V2 sont les n° 48 à 60 de [`questions-ouvertes.md`](questions-ouvertes.md).
