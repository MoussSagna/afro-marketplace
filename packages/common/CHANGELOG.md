# @afro/common

## 0.9.0

No changes in this release.

## 0.8.0

No changes in this release.

## 0.7.1

No changes in this release.

## 0.7.0

### Minor Changes

- 92020cd: App mobile : « Créer un événement » en 5 étapes (type, date et lieu, invités, budget exact, prestations) avec récapitulatif, comme sur le site ; même parcours pour modifier un événement.
- 97e77cf: App mobile : « Ajuster pour ce prestataire » change les invités ou le budget pour une seule demande de devis, et des idées de précisions s'ajoutent au message d'un toucher.
- 05bfd27: App mobile : la recherche se filtre par prestations, type d'événement, langues parlées et zone de déplacement, comme sur le site.
- 40ba2c0: Nouvelle page « Demander un devis » : depuis un événement, la demande reprend l'événement (date, lieu, invités, budget), sans rien ressaisir ; sinon, on choisit l'un de ses événements à venir ou « Sans événement ». Le prestataire est ajouté à l'événement avec le statut « Devis demandé ».
- c773fe3: Nouvelle page « Mes avis » dans l'espace client : les avis à laisser après une prestation, puis les avis déjà donnés avec la réponse du prestataire.

### Patch Changes

- 3425d21: App mobile : l'agenda du prestataire montre aussi les demandes en attente, et le détail du jour choisi, comme sur le site.
- 0df544a: App mobile : comptes client et prestataire séparés (choix à l'inscription, chaque compte arrive sur son espace, plus de « mode pro ») et confirmation du mot de passe à l'inscription.
- ea50906: App mobile : le prestataire cherche, filtre et trie ses demandes reçues, rangées en 5 onglets comme sur le site.
- c0c681f: App mobile : le détail d'une demande reçue montre la photo, le délai pour répondre, les disponibilités du jour, le client et le suivi, comme sur le site.
- 97e77cf: App mobile : la demande de devis reprend l'événement (date, lieu, invités, budget) et prépare le message.
- 3e07cfe: App mobile : sans réseau, l'app le dit, garde affiché ce qui est déjà chargé et reprend les chargements toute seule au retour de la connexion.
- 1776681: App mobile : un nouveau prestataire crée son profil et l'envoie en validation sans quitter l'app.
- b60c553: App mobile : ajouter, modifier et supprimer un invité, avec les mêmes contrôles de doublons que le site.
- a4707db: App mobile : importer des invités depuis un fichier CSV, en 4 étapes comme sur le site.
- c493072: App mobile : onglet « Invités » d'un événement, avec les chiffres, la recherche, la fiche d'un invité et sa réponse.
- f8382b1: App mobile : sélectionner plusieurs invités (réponse, suppression) et exporter la liste en CSV.
- 6df2cb4: App mobile : écran « Mes avis » (à laisser, laissés, réponse du prestataire) et accès direct à « Mes réservations » depuis « Mon compte ».
- a27e8bc: App mobile : « Mes événements » se filtre par période, se recherche et montre le budget de chaque événement.
- 35ace83: App mobile : dans ses messages, le prestataire voit où en est chaque demande et peut faire un devis depuis la conversation, comme sur le site.
- d7e5a23: App mobile : « Mon événement » a des onglets, une jauge du budget, le montant des devis et les prestations à trouver.
- c710cc4: App mobile : notifications push (demandes, devis, réservations, messages), à activer dans Mon compte → Notifications.
- a581bc9: App mobile : le prestataire voit sa page comme un client, copie ou partage son lien et sait ce qu'il reste à compléter, comme sur le site. Les liens vers le site ouvrent la vraie adresse de production.
- ac180b4: App mobile : on peut partager la fiche d'un prestataire, et un prestataire choisit les types d'événements qu'il accepte.
- 970263e: App mobile : le prestataire ajoute et supprime les photos de son profil dans l'app.
- 4dd3f96: App mobile : le prestataire retrouve ses réservations à venir, passées et annulées, comme sur le site.
- d9edec2: App mobile : le tableau de bord du prestataire reprend celui du site (chiffres, demandes récentes, prochaines dates, performances).
- b737a92: App mobile : les communes de France sont proposées pendant la frappe, dans la création d'un événement (code postal rempli s'il est unique) et dans la recherche.
- 581de86: Notifications push : la base sait quels téléphones prévenir pour chaque compte (rien n'est encore envoyé).

## 0.6.0

No changes in this release.

## 0.5.0

### Patch Changes

- 7731d9a: Invités d'un événement, données et API : modèle, règles (personnes attendues, doublons), opérations de l'ApiClient (démo et Supabase), table `event_guests` protégée (organisateur seulement) et 14 invités de démo sur le mariage d'Aïssatou. Rien ne change encore à l'écran.
- 245d755: Invités d'un événement : importer une liste depuis un fichier CSV (Excel), en 4 étapes : le fichier, les colonnes devinées, la vérification ligne par ligne (doublons, erreurs), puis le bilan avec les lignes rejetées à corriger.
- d51a61a: Invités d'un événement : import groupé côté serveur (démo et Supabase), tout ou rien, avec les doublons ignorés ou mis à jour. Rien ne change encore à l'écran.
- 58fa37a: Onglet « Invités » : sélection de plusieurs invités (case par ligne ou toute la page), barre d'actions groupées (changer la réponse, exporter la sélection, supprimer avec confirmation) et export CSV de la liste affichée, lisible par Excel.

## 0.4.0

### Patch Changes

- d3c1784: Back-office admin : nouvelle fiche d'un compte (ses demandes, événements, signalements, informations, fiche prestataire et historique de modération), avec écrire par e-mail et suspendre ou réactiver.
- 62e57a6: Back-office admin, page « Prestataires » : un menu ⋮ sur chaque ligne pour voir la fiche publique ou le dossier, écrire par e-mail, donner ou retirer le badge « Pro vérifié », dépublier ou remettre en ligne, suspendre le compte.
- 18912b6: Back-office admin : nouvelle page « Prestataires » (à la place de « Profils à valider ») avec tous les prestataires rangés par statut (à valider, en ligne, en pause, corrections, refusés ou suspendus), une recherche, un filtre par catégorie et un tri.
- 9d53733: Back-office admin, page « Signalements » : « Avertir l'auteur… » envoie un message que la personne lit à sa prochaine visite (« J'ai compris »), avec l'option de masquer aussi le contenu ; le nombre d'avertissements s'affiche à côté de l'auteur.
- 06d4256: Back-office admin, page « Signalements » : onglets avec leur nombre sur une seule ligne, liens vers le contenu signalé, son auteur et la personne qui a signalé, et confirmation avant de suspendre un compte.
- 4fadf14: Back-office admin, page « Utilisateurs » : onglets par type de compte (clients, prestataires, admins) avec leur nombre, filtre de statut, tri, et recherche par ville ou nom de la fiche prestataire.

## 0.3.0

### Minor Changes

- 1270ed0: Espace prestataire sur téléphone : la barre d'onglets du bas de l'app en mode pro (Tableau, Demandes, Messages, Agenda, Profil) remplace la navbar et la rangée de liens du haut. « Ma fiche prestataire » et « Avis reçus » s'ouvrent depuis « Profil ».
- 710447d: Espace prestataire sur ordinateur : « Demandes reçues » en tableau, avec 5 onglets, une recherche, un filtre par date d'événement, un tri et le bouton « Faire un devis ».
- 8fbb8ff: Espace prestataire sur ordinateur : nouveau détail d'une demande (en-tête photo, disponibilité ce jour-là, actions, client et suivi de la demande).
- a704442: Espace prestataire sur ordinateur : nouvelle page « Réservations » (à venir, passées, annulées), dans le menu latéral.
- 4193ab9: Espace prestataire sur ordinateur : menu latéral brun et nouveau tableau de bord (chiffres clés, demandes récentes, prochaines dates, performances, complétude de la fiche).

### Patch Changes

- 7cd525b: Espace prestataire sur ordinateur : nouvel agenda (réservations, demandes et devis en attente, jours bloqués, réglage par jour dans une fenêtre).

## 0.2.1

No changes in this release.

## 0.2.0

### Minor Changes

- 44c3a93: Villes : pendant la frappe, le site propose les communes de France (API Géo de l'État, gratuite et sans clé), avec leur département. Dans la création d'un événement, choisir une commune remplit aussi le code postal quand il n'y en a qu'un ; la recherche « Où ? » utilise les mêmes propositions.
- 1ef1fdf: Barre d'onglets du bas : le site sur téléphone reproduit exactement celle de l'app (rétraction en rond au défilement, verre clair ou sombre selon le téléphone, pastille dans le rond). Les valeurs (onglets, dimensions, seuils, durée, courbe, couleurs) sont partagées dans `@afro/common` et lues par les deux apps.
- 2514e13: App mobile : pendant une recherche, une barre compacte façon Airbnb remplace la pilule : flèche retour, résumé sur deux lignes (« Recherche en cours » et « Traiteur · Paris · 29 nov. · 150 invités ») et bouton Filtres. Le site affiche la même barre sur téléphone, en haut des résultats.
- 599c4cb: Événements : un budget exact facultatif (privé, seule sa fourchette est montrée aux prestataires) et les prestations souhaitées, préparés pour le nouveau parcours de création.
- 814f892: Événements du site : nouveau parcours « Créer un événement » en 5 étapes (type, date et lieu, invités, budget exact privé, prestations souhaitées), avec un récapitulatif et l'écran « Ton événement est prêt » qui mène aux prestataires à trouver. Le même parcours sert à modifier un événement, sur téléphone comme sur ordinateur.
- ca63081: Accueil : un feed de découverte façon Pinterest remplace l'accueil vitrine. La recherche guidée, des filtres collants (Tout, Mariage, Anniversaire, Baptême, Traiteur, Décoration…) et une grille de photos en colonnes, avec une transition douce au changement de filtre, les informations sur chaque photo le cœur des favoris une fois connecté, et une transition animée de la photo vers la fiche du prestataire au clic.
- a094a39: Inscription : quand le back-end ne demande pas de confirmer l'email (Supabase avec « Confirm email » coupé, pendant la phase de dev), le site et l'app connectent tout de suite, sans écran du code. Les emails de code (inscription, mot de passe oublié) sont aussi aux couleurs de Wenzee.
- f771e28: « Mes événements » sur le site : puces À venir / En cours / Passés avec leur nombre, recherche par nom ou ville, nouvelle carte avec la période, la barre du budget et un menu ⋮ (Modifier, Supprimer) ; deux événements de démo (aujourd'hui et passé).
- efa26ac: Messagerie du site : le bouton « ⋮ » permet de choisir plusieurs discussions, puis de les marquer comme lues ou non lues, de les archiver (nouveau filtre « Archivées ») ou de les supprimer, sur téléphone comme sur ordinateur. Ces actions ne changent rien pour l'autre personne.
- 9c1df48: Site : la connexion et l'inscription s'ouvrent dans une modal « Se connecter ou s'inscrire » depuis l'icône Profil et le menu Hamburger, sans quitter la page (onglets animés, confirmation du mot de passe, code à 6 chiffres, Google). Après la connexion, on reste sur la page.
- 06328f2: Inscription : le formulaire demande aussi le nom (site : page et fenêtre d'inscription ; app : écran d'inscription).

### Patch Changes

- 7d687b3: Messagerie de l'app : le bouton « ⋮ » (ou un appui long sur une conversation) permet de choisir plusieurs discussions, puis de les marquer comme lues ou non lues, de les archiver (nouvelle pastille « Archivées ») ou de les supprimer. Ces actions ne changent rien pour l'autre personne. La liste ne saute plus vers le bas pendant son rechargement automatique.
- 768cea3: Les noms des valeurs (types d'événement, budgets, statuts, langues…) sont écrits une seule fois pour le site et l'app.
