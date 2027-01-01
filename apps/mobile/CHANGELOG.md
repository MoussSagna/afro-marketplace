# @afro/mobile

## 0.9.0

### Minor Changes

- be6b1a5: App mobile : accepter un devis depuis la comparaison, avec son effet sur le budget, puis prévenir les autres prestataires en un geste.
- a687f5e: App mobile : un avertissement de l'équipe Wenzee s'affiche dans l'app, comme sur le site, jusqu'à « J'ai compris ».
- ba19e0e: App mobile : voir ce qu'un devis reçu changerait dans le budget avant de l'accepter, et une alerte quand le budget est dépassé.
- f587cca: App mobile : noter les paiements d'une dépense ou d'une réservation, et voir ce qui reste à payer dans l'onglet « Budget ».
- 30391b1: App mobile : l'onglet « Budget » d'un événement montre ce qui reste, les postes et les dépenses ajoutées à la main ; on peut répartir son budget.
- 00e1b97: App mobile : « À faire bientôt » sur l'événement, décalage des tâches quand la date change et réglage du rappel du lundi.
- 1299819: App mobile : ajouter, modifier et retirer une tâche de la checklist, ou partir d'une liste vide.
- 280036e: App mobile : la checklist d'un événement, avec la liste proposée, la progression et ce qui est à faire en premier.
- 67bf4a2: App mobile : comparer deux devis d'un même métier face à face (prix, budget, prestations, avis, conditions), et signaler les devis expirés.
- 6183ed3: App mobile : une notification sur le téléphone pour un nouveau besoin, une proposition reçue et un besoin pourvu.
- 0acd0f4: App mobile : les prestataires voient les besoins des clients (« Opportunités »), se proposent, et suivent ou retirent leurs propositions.
- f0018c2: App mobile : publier un besoin pour un événement, voir les propositions reçues, demander un devis, décliner ou fermer le besoin.
- 463dade: App mobile : suivi des erreurs (Sentry, éteint sans réglage) et un écran clair quand l'app plante.
- ff28b62: App mobile : un onboarding plein écran, trois pages à faire glisser au premier lancement et pour les nouveaux comptes, à revoir depuis « Mon compte ».

### Patch Changes

- @afro/common@0.9.0
  - @afro/config@0.9.0

## 0.8.0

### Patch Changes

- @afro/common@0.8.0
  - @afro/config@0.8.0

## 0.7.1

### Patch Changes

- @afro/common@0.7.1
  - @afro/config@0.7.1

## 0.7.0

### Minor Changes

- 3425d21: App mobile : l'agenda du prestataire montre aussi les demandes en attente, et le détail du jour choisi, comme sur le site.
- a30c191: App mobile : sur Favoris, Événements, Messages et Compte, le grand titre défile avec la page puis laisse place à une barre fine en haut, comme sur le site.
- 0df544a: App mobile : comptes client et prestataire séparés (choix à l'inscription, chaque compte arrive sur son espace, plus de « mode pro ») et confirmation du mot de passe à l'inscription.
- 92020cd: App mobile : « Créer un événement » en 5 étapes (type, date et lieu, invités, budget exact, prestations) avec récapitulatif, comme sur le site ; même parcours pour modifier un événement.
- ea50906: App mobile : le prestataire cherche, filtre et trie ses demandes reçues, rangées en 5 onglets comme sur le site.
- c0c681f: App mobile : le détail d'une demande reçue montre la photo, le délai pour répondre, les disponibilités du jour, le client et le suivi, comme sur le site.
- 97e77cf: App mobile : « Ajuster pour ce prestataire » change les invités ou le budget pour une seule demande de devis, et des idées de précisions s'ajoutent au message d'un toucher.
- 97e77cf: App mobile : la demande de devis reprend l'événement (date, lieu, invités, budget) et prépare le message.
- 05bfd27: App mobile : la recherche se filtre par prestations, type d'événement, langues parlées et zone de déplacement, comme sur le site.
- 3e07cfe: App mobile : sans réseau, l'app le dit, garde affiché ce qui est déjà chargé et reprend les chargements toute seule au retour de la connexion.
- 1776681: App mobile : un nouveau prestataire crée son profil et l'envoie en validation sans quitter l'app.
- b60c553: App mobile : ajouter, modifier et supprimer un invité, avec les mêmes contrôles de doublons que le site.
- a4707db: App mobile : importer des invités depuis un fichier CSV, en 4 étapes comme sur le site.
- c493072: App mobile : onglet « Invités » d'un événement, avec les chiffres, la recherche, la fiche d'un invité et sa réponse.
- f8382b1: App mobile : sélectionner plusieurs invités (réponse, suppression) et exporter la liste en CSV.
- 6df2cb4: App mobile : écran « Mes avis » (à laisser, laissés, réponse du prestataire) et accès direct à « Mes réservations » depuis « Mon compte ».
- a27e8bc: App mobile : « Mes événements » se filtre par période, se recherche et montre le budget de chaque événement.
- 35ace83: App mobile : dans ses messages, le prestataire voit où en est chaque demande et peut faire un devis depuis la conversation, comme sur le site.
- ecf4c1a: App mobile : une pastille « Réservations » dans les Messages du client ; « Devis » ne montre plus que les devis en attente de réponse, comme sur le site.
- d7e5a23: App mobile : « Mon événement » a des onglets, une jauge du budget, le montant des devis et les prestations à trouver.
- c710cc4: App mobile : notifications push (demandes, devis, réservations, messages), à activer dans Mon compte → Notifications.
- a581bc9: App mobile : le prestataire voit sa page comme un client, copie ou partage son lien et sait ce qu'il reste à compléter, comme sur le site. Les liens vers le site ouvrent la vraie adresse de production.
- ac180b4: App mobile : on peut partager la fiche d'un prestataire, et un prestataire choisit les types d'événements qu'il accepte.
- 970263e: App mobile : le prestataire ajoute et supprime les photos de son profil dans l'app.
- 4dd3f96: App mobile : le prestataire retrouve ses réservations à venir, passées et annulées, comme sur le site.
- d9edec2: App mobile : le tableau de bord du prestataire reprend celui du site (chiffres, demandes récentes, prochaines dates, performances).
- b737a92: App mobile : les communes de France sont proposées pendant la frappe, dans la création d'un événement (code postal rempli s'il est unique) et dans la recherche.

### Patch Changes

- 74495aa: App mobile : messages lus par VoiceOver, boutons plus faciles à toucher et dates bloquées plus lisibles.
- 4e13763: App mobile : les cartes, les messages courts et le cœur des favoris s'animent en douceur.
- 80b2fd2: App mobile : plus d'avertissement Reanimated à l'ouverture des panneaux du bas.
- f969442: App mobile : le thème suit le téléphone quand on choisit « Système », et l'app de test Android peut être fabriquée.
- 7a61ba2: App mobile : « Ajouter un invité » et toutes les fenêtres du même genre utilisent le panneau du bas de « Langue ».
- 7a2d906: App mobile : reliée au projet Expo « wenzee », nécessaire pour les notifications push et les builds.
- Updated dependencies [3425d21]
- Updated dependencies [0df544a]
- Updated dependencies [92020cd]
- Updated dependencies [ea50906]
- Updated dependencies [c0c681f]
- Updated dependencies [97e77cf]
- Updated dependencies [97e77cf]
- Updated dependencies [05bfd27]
- Updated dependencies [3e07cfe]
- Updated dependencies [1776681]
- Updated dependencies [b60c553]
- Updated dependencies [a4707db]
- Updated dependencies [c493072]
- Updated dependencies [f8382b1]
- Updated dependencies [6df2cb4]
- Updated dependencies [a27e8bc]
- Updated dependencies [35ace83]
- Updated dependencies [d7e5a23]
- Updated dependencies [c710cc4]
- Updated dependencies [a581bc9]
- Updated dependencies [ac180b4]
- Updated dependencies [970263e]
- Updated dependencies [4dd3f96]
- Updated dependencies [d9edec2]
- Updated dependencies [b737a92]
- Updated dependencies [40ba2c0]
- Updated dependencies [c773fe3]
- Updated dependencies [581de86]
  - @afro/common@0.7.0
  - @afro/config@0.7.0

## 0.6.0

### Patch Changes

- @afro/common@0.6.0
  - @afro/config@0.6.0

## 0.5.0

### Patch Changes

- Updated dependencies [7731d9a]
- Updated dependencies [245d755]
- Updated dependencies [d51a61a]
- Updated dependencies [58fa37a]
  - @afro/common@0.5.0
  - @afro/config@0.5.0

## 0.4.0

### Patch Changes

- 9a004c8: Expo 58.1.4 et les paquets liés (expo-router, react-native 0.88.2…) alignés sur les versions attendues par le SDK.
- Updated dependencies [d3c1784]
- Updated dependencies [62e57a6]
- Updated dependencies [18912b6]
- Updated dependencies [9d53733]
- Updated dependencies [06d4256]
- Updated dependencies [4fadf14]
  - @afro/common@0.4.0
  - @afro/config@0.4.0

## 0.3.0

### Patch Changes

- Updated dependencies [1270ed0]
- Updated dependencies [7cd525b]
- Updated dependencies [710447d]
- Updated dependencies [8fbb8ff]
- Updated dependencies [a704442]
- Updated dependencies [4193ab9]
  - @afro/common@0.3.0
  - @afro/config@0.3.0

## 0.2.1

### Patch Changes

- @afro/common@0.2.1
  - @afro/config@0.2.1

## 0.2.0

### Minor Changes

- 1ef1fdf: Barre d'onglets du bas : le site sur téléphone reproduit exactement celle de l'app (rétraction en rond au défilement, verre clair ou sombre selon le téléphone, pastille dans le rond). Les valeurs (onglets, dimensions, seuils, durée, courbe, couleurs) sont partagées dans `@afro/common` et lues par les deux apps.
- 2514e13: App mobile : pendant une recherche, une barre compacte façon Airbnb remplace la pilule : flèche retour, résumé sur deux lignes (« Recherche en cours » et « Traiteur · Paris · 29 nov. · 150 invités ») et bouton Filtres. Le site affiche la même barre sur téléphone, en haut des résultats.
- a094a39: Inscription : quand le back-end ne demande pas de confirmer l'email (Supabase avec « Confirm email » coupé, pendant la phase de dev), le site et l'app connectent tout de suite, sans écran du code. Les emails de code (inscription, mot de passe oublié) sont aussi aux couleurs de Wenzee.
- 7d687b3: Messagerie de l'app : le bouton « ⋮ » (ou un appui long sur une conversation) permet de choisir plusieurs discussions, puis de les marquer comme lues ou non lues, de les archiver (nouvelle pastille « Archivées ») ou de les supprimer. Ces actions ne changent rien pour l'autre personne. La liste ne saute plus vers le bas pendant son rechargement automatique.
- 06328f2: Inscription : le formulaire demande aussi le nom (site : page et fenêtre d'inscription ; app : écran d'inscription).

### Patch Changes

- Updated dependencies [44c3a93]
- Updated dependencies [1ef1fdf]
- Updated dependencies [2514e13]
- Updated dependencies [599c4cb]
- Updated dependencies [814f892]
- Updated dependencies [ca63081]
- Updated dependencies [a094a39]
- Updated dependencies [f771e28]
- Updated dependencies [7d687b3]
- Updated dependencies [efa26ac]
- Updated dependencies [9c1df48]
- Updated dependencies [06328f2]
- Updated dependencies [768cea3]
  - @afro/common@0.2.0
  - @afro/config@0.2.0
