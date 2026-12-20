# @afro/common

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
