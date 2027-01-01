# @afro/web

## 0.9.0

### Patch Changes

- 471ebdf: Inscription prestataire : l'ajout de ses propres photos fonctionne de nouveau (fini « Photo illisible. »).
- @afro/common@0.9.0

## 0.8.0

### Minor Changes

- 7696899: Publier un besoin : la demande de devis dit qu'elle vient d'une proposition, le besoin passe en « Pourvu » quand un devis est accepté, et des e-mails préviennent le client et les prestataires.
- 65516f8: Publier un besoin : depuis « Mon événement », décris ce qu’il te manque et reçois les propositions des prestataires concernés.
- 56a620f: Mon événement, onglet Budget : voir ce qu'un devis reçu changerait avant de l'accepter, et être alerté quand le budget est dépassé, avec les postes en cause.
- 8d1bc15: Mon événement, onglet Budget : noter ses paiements (acompte, solde), voir la liste « À payer » avec les dates, et retrouver ce qui a été versé sur une réservation annulée.
- ee02e6f: Mon événement, onglet Budget : répartir son budget par poste, ajouter les dépenses faites hors de Wenzee, et voir d'un coup d'œil ce qui reste, ce qui est payé et ce qui dépasse.
- dc3d9f8: Mon événement : « À faire bientôt » montre les prochaines tâches dès la vue d'ensemble, et si la date de l'événement change, tes tâches peuvent suivre en un clic.
- 826f33d: Mon événement, nouvel onglet Checklist : une liste de tâches proposée selon l'événement, avec une date conseillée pour chacune, à cocher, modifier et compléter. Ce que tu fais sur Wenzee se coche tout seul.
- 89618b2: Checklist d'un événement : le lundi matin, un seul e-mail rappelle ce qui est à faire cette semaine. Il se règle dans l'onglet Checklist ou dans Mon compte.
- cfb505f: Comparer les devis : dès deux devis du même métier, on les voit côte à côte depuis « Mon événement ». Un devis expiré ne compte plus dans le budget.
- 25bc3ef: Opportunités : les prestataires voient les besoins des clients qui les concernent (leur métier, leur zone, leurs dates libres) et se proposent.
- 06660ff: Premiers pas : une carte montre à un nouveau client ou prestataire les 4 étapes pour démarrer. Elle se coche toute seule, se masque, et disparaît une fois finie.
- 7395018: Comparer les devis : la fenêtre « Accepter » montre ce qui reste au budget, et on peut ensuite refuser les autres devis en une fois, en prévenant leurs prestataires.
- e6982d9: Tutoriel de bienvenue : à la première connexion, trois fenêtres expliquent Wenzee au client ou au prestataire. On peut le passer, et le revoir depuis « Mon compte ».

### Patch Changes

- 5d0c181: Mon événement : une réservation annulée ne compte plus dans le montant engagé du budget.
- b3dddc7: Recherche : le filtre « Se déplace jusqu’à… » trouve aussi les vrais prestataires, dont la position est maintenant enregistrée avec leur ville.
- @afro/common@0.8.0

## 0.7.1

### Patch Changes

- 5fa3609: Une page qui plante affiche « Un problème est survenu » en français, avec un bouton pour recharger. Le site signale ses pannes à l'équipe, sans donnée personnelle, et le pied de page ne propose plus la lettre d'information (elle n'enregistrait pas les adresses).
- @afro/common@0.7.1

## 0.7.0

### Minor Changes

- 40ba2c0: Nouvelle page « Demander un devis » : depuis un événement, la demande reprend l'événement (date, lieu, invités, budget), sans rien ressaisir ; sinon, on choisit l'un de ses événements à venir ou « Sans événement ». Le prestataire est ajouté à l'événement avec le statut « Devis demandé ».
- c773fe3: Nouvelle page « Mes avis » dans l'espace client : les avis à laisser après une prestation, puis les avis déjà donnés avec la réponse du prestataire.

### Patch Changes

- 0df544a: App mobile : comptes client et prestataire séparés (choix à l'inscription, chaque compte arrive sur son espace, plus de « mode pro ») et confirmation du mot de passe à l'inscription.
- 92020cd: App mobile : « Créer un événement » en 5 étapes (type, date et lieu, invités, budget exact, prestations) avec récapitulatif, comme sur le site ; même parcours pour modifier un événement.
- ea50906: App mobile : le prestataire cherche, filtre et trie ses demandes reçues, rangées en 5 onglets comme sur le site.
- c0c681f: App mobile : le détail d'une demande reçue montre la photo, le délai pour répondre, les disponibilités du jour, le client et le suivi, comme sur le site.
- 97e77cf: App mobile : « Ajuster pour ce prestataire » change les invités ou le budget pour une seule demande de devis, et des idées de précisions s'ajoutent au message d'un toucher.
- 05bfd27: App mobile : la recherche se filtre par prestations, type d'événement, langues parlées et zone de déplacement, comme sur le site.
- a4707db: App mobile : importer des invités depuis un fichier CSV, en 4 étapes comme sur le site.
- c493072: App mobile : onglet « Invités » d'un événement, avec les chiffres, la recherche, la fiche d'un invité et sa réponse.
- a27e8bc: App mobile : « Mes événements » se filtre par période, se recherche et montre le budget de chaque événement.
- d7e5a23: App mobile : « Mon événement » a des onglets, une jauge du budget, le montant des devis et les prestations à trouver.
- ac180b4: App mobile : on peut partager la fiche d'un prestataire, et un prestataire choisit les types d'événements qu'il accepte.
- 4dd3f96: App mobile : le prestataire retrouve ses réservations à venir, passées et annulées, comme sur le site.
- d9edec2: App mobile : le tableau de bord du prestataire reprend celui du site (chiffres, demandes récentes, prochaines dates, performances).
- b737a92: App mobile : les communes de France sont proposées pendant la frappe, dans la création d'un événement (code postal rempli s'il est unique) et dans la recherche.
- 3212a40: Fiche prestataire : le bouton « Ajouter à un événement » a le même style que les autres boutons, y compris depuis un événement.
- 735a632: Demande de devis depuis un événement : « Ajuster pour ce prestataire » (invités et budget pour cette demande seulement) et idées de précisions à ajouter au message en un clic.
- 67dbc7e: Sur ordinateur et tablette, la page Messages du client reprend la mise en page de celle du prestataire (recherche, filtres, en-tête de l'événement, carte de la demande).
- 424789a: Sur ordinateur et tablette, « Messages » est dans le menu du site (avec la pastille des non-lus) et n'est plus un onglet de l'espace client.
- b7f0e6e: Fiche prestataire sur ordinateur et tablette : bouton « Partager » à côté du cœur des favoris.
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

## 0.6.0

### Minor Changes

- Version 0.6.0 : référencement complet (SEO-1 à SEO-5), e-mails de notification, textes légaux, accès direct à « Mes demandes » et « Mes réservations » sur téléphone, grand ménage du code du site (R1 à R6).

### Patch Changes

- 0e95453: Sur téléphone, « Mes demandes » et « Mes réservations » s'ouvrent directement depuis le Profil (nouvelle carte « Demandes et réservations »).
- 8c0876d: Sur téléphone, « Mes demandes » et « Mes réservations » perdent l'ancienne rangée d'icônes et gagnent un en-tête « ← titre » qui ramène au Profil.
- 9a104af: Référencement : chaque page publie son titre, sa description, son adresse officielle et un aperçu de partage (WhatsApp, Instagram…) ; les espaces privés restent hors de Google.
- ca728b1: Référencement : un contrôle automatique vérifie à chaque changement les titres, descriptions, aperçus de partage et le plan du site ; les descriptions des catégories sont raccourcies pour ne plus être coupées par Google.
- 4c519f5: Référencement : une fiche prestataire partagée (WhatsApp, Instagram…) affiche le nom, la ville et la photo du prestataire, et une fiche inconnue répond une vraie page introuvable.
- 6511301: Référencement : le plan du site lu par Google liste les fiches prestataires publiées, tirées de la base, dès leur publication.
- 5bfb57a: Référencement : l'accueil, les pages fixes et les catégories arrivent avec leur titre, leur description et leur aperçu de partage déjà prêts, lisibles par Google et WhatsApp sans JavaScript.
- 7385e97: Textes légaux complets : CGU, mentions légales et politique de confidentialité, avec sommaire et informations de l'éditeur à compléter dans un seul fichier.
- @afro/common@0.6.0

## 0.5.0

### Minor Changes

- Version 0.5.0 : liste d'invités des événements (ajout, import CSV, actions groupées, téléphone) et production sur sa propre base Supabase.

### Patch Changes

- 245d755: Invités d'un événement : importer une liste depuis un fichier CSV (Excel), en 4 étapes : le fichier, les colonnes devinées, la vérification ligne par ligne (doublons, erreurs), puis le bilan avec les lignes rejetées à corriger.
- 5c34fd7: « Mon événement » : nouvel onglet « Invités » sur ordinateur. Liste des invités avec recherche, filtres, tri et pages, ajout et modification dans un panneau (doublons signalés), réponse modifiable en un clic, suppression confirmée, et chiffres à jour (invités, confirmés, en attente, déclinés, personnes attendues). Le bandeau parle désormais des invités « prévus ».
- 58fa37a: Onglet « Invités » : sélection de plusieurs invités (case par ligne ou toute la page), barre d'actions groupées (changer la réponse, exporter la sélection, supprimer avec confirmation) et export CSV de la liste affichée, lisible par Excel.
- 871cee3: Invités d'un événement sur téléphone : sélectionner plusieurs invités (réponse, export, suppression groupés) et importer une liste CSV dans une fenêtre en plein écran pensée pour le petit écran.
- 280300e: Invités d'un événement sur téléphone : des cartes à la place du tableau, la fiche d'un invité (réponse en un geste, modifier, supprimer) et le formulaire dans des panneaux du bas, « Importer » et « Ajouter un invité » toujours sous le pouce.
- 6a4c3bf: Production prête pour la vraie base : base Supabase de production sans données de démo (catégories seulement), plan du site sans prestataires de démo sur la vraie base.
- Updated dependencies [7731d9a]
- Updated dependencies [245d755]
- Updated dependencies [d51a61a]
- Updated dependencies [58fa37a]
  - @afro/common@0.5.0

## 0.4.0

### Minor Changes

- Mise en production de la refonte du back-office admin (#192 à #201) : gabarit comme l'espace pro, pages Prestataires et Utilisateurs, fiche d'un compte, signalements avec avertissement de l'auteur.

### Patch Changes

- d3c1784: Back-office admin : nouvelle fiche d'un compte (ses demandes, événements, signalements, informations, fiche prestataire et historique de modération), avec écrire par e-mail et suspendre ou réactiver.
- 69d018b: Back-office admin : même menu latéral brun et rétractable que l'espace prestataire (pastilles « à valider » et « à traiter », compte et déconnexion en bas), le même menu dans le tiroir sur téléphone, filtres des signalements sur deux lignes et barre « Prendre une décision » en bas de la fiche à valider sur téléphone.
- 62e57a6: Back-office admin, page « Prestataires » : un menu ⋮ sur chaque ligne pour voir la fiche publique ou le dossier, écrire par e-mail, donner ou retirer le badge « Pro vérifié », dépublier ou remettre en ligne, suspendre le compte.
- 18912b6: Back-office admin : nouvelle page « Prestataires » (à la place de « Profils à valider ») avec tous les prestataires rangés par statut (à valider, en ligne, en pause, corrections, refusés ou suspendus), une recherche, un filtre par catégorie et un tri.
- 60ac5df: Back-office admin : le lien « Voir le site » est retiré du menu.
- 9d53733: Back-office admin, page « Signalements » : « Avertir l'auteur… » envoie un message que la personne lit à sa prochaine visite (« J'ai compris »), avec l'option de masquer aussi le contenu ; le nombre d'avertissements s'affiche à côté de l'auteur.
- 06d4256: Back-office admin, page « Signalements » : onglets avec leur nombre sur une seule ligne, liens vers le contenu signalé, son auteur et la personne qui a signalé, et confirmation avant de suspendre un compte.
- 4fadf14: Back-office admin, page « Utilisateurs » : onglets par type de compte (clients, prestataires, admins) avec leur nombre, filtre de statut, tri, et recherche par ville ou nom de la fiche prestataire.
- Updated dependencies [d3c1784]
- Updated dependencies [62e57a6]
- Updated dependencies [18912b6]
- Updated dependencies [9d53733]
- Updated dependencies [06d4256]
- Updated dependencies [4fadf14]
  - @afro/common@0.4.0

## 0.3.0

### Minor Changes

- 1270ed0: Espace prestataire sur téléphone : la barre d'onglets du bas de l'app en mode pro (Tableau, Demandes, Messages, Agenda, Profil) remplace la navbar et la rangée de liens du haut. « Ma fiche prestataire » et « Avis reçus » s'ouvrent depuis « Profil ».
- 710447d: Espace prestataire sur ordinateur : « Demandes reçues » en tableau, avec 5 onglets, une recherche, un filtre par date d'événement, un tri et le bouton « Faire un devis ».
- 8fbb8ff: Espace prestataire sur ordinateur : nouveau détail d'une demande (en-tête photo, disponibilité ce jour-là, actions, client et suivi de la demande).
- 47d020f: Espace prestataire sur ordinateur : « Ma page publique » montre sa fiche telle que les clients la voient, sans quitter l'espace pro, avec « Copier le lien » et « Modifier ma fiche ».
- a704442: Espace prestataire sur ordinateur : nouvelle page « Réservations » (à venir, passées, annulées), dans le menu latéral.
- 4193ab9: Espace prestataire sur ordinateur : menu latéral brun et nouveau tableau de bord (chiffres clés, demandes récentes, prochaines dates, performances, complétude de la fiche).

### Patch Changes

- 7cd525b: Espace prestataire sur ordinateur : nouvel agenda (réservations, demandes et devis en attente, jours bloqués, réglage par jour dans une fenêtre).
- af63850: Espace prestataire sur ordinateur : la zone de contenu fait au moins la hauteur de l'écran, le pied de page reste en dessous.
- d87d430: Espace prestataire sur ordinateur : le menu latéral se réduit aux icônes (76 px) avec des infobulles, et garde son état.
- 8f45340: Espace prestataire sur ordinateur : messagerie refaite (deux cartes, recherche, filtre « Demandes », état de la demande sur chaque ligne, événement en en-tête, carte « Faire un devis » dans le fil, menu de la conversation).
- 59ab7f1: Espace prestataire sur téléphone : agenda refait (calendrier compact, toucher un jour le sélectionne et affiche son détail, réglage par jour en panneau du bas).
- ad40d27: Espace prestataire sur téléphone : « Demandes reçues » refaite (sans titre, en-tête qui se réduit en défilant, pastilles, cartes avec « Faire un devis » et « Message », panneau « Filtrer et trier »).
- b8fe7b0: Espace prestataire sur téléphone : détail d'une demande refait (photo en haut sous l'en-tête, barre d'action collée en bas à la place des onglets, « Refuser la demande » dans le menu « ⋯ »).
- db3b777: Espace prestataire sur téléphone : messagerie refaite comme sur ordinateur (pastilles Demandes, étiquettes d'état, bandeau « Faire un devis », menu ⋮ en panneau du bas).
- 4245dec: Espace prestataire sur téléphone : « Ma page publique » s'affiche comme la voit le client (étiquette « Aperçu · vue client », panneau Partager, bouton « Modifier ma fiche » en bas), et s'ouvre depuis Profil.
- d30f8ca: Espace prestataire sur téléphone : « Réservations » refaite (pastilles en haut, cartes compactes) et accessible depuis l'onglet Profil et la case du tableau de bord.
- df3836b: Espace prestataire sur téléphone : tableau de bord refait (en-tête avec logo et avatar, chiffres en 2 × 2, demandes récentes compactes, prochaines dates avec flèches, carte « Booste ta visibilité »).
- 0883cc9: Profil prestataire sur téléphone : « Réservations », « Ma fiche » et « Avis reçus » ont une flèche de retour vers Mon compte, comme « Informations personnelles ».
- Updated dependencies [1270ed0]
- Updated dependencies [7cd525b]
- Updated dependencies [710447d]
- Updated dependencies [8fbb8ff]
- Updated dependencies [a704442]
- Updated dependencies [4193ab9]
  - @afro/common@0.3.0

## 0.2.1

### Patch Changes

- 6eb2671: Site de production : les raccourcis « comptes de démo » (page de connexion, lien « comptes de test ») n'apparaissent plus. Ils restent sur la préview dev et en local.
- @afro/common@0.2.1

## 0.2.0

### Minor Changes

- 44c3a93: Villes : pendant la frappe, le site propose les communes de France (API Géo de l'État, gratuite et sans clé), avec leur département. Dans la création d'un événement, choisir une commune remplit aussi le code postal quand il n'y en a qu'un ; la recherche « Où ? » utilise les mêmes propositions.
- 1ef1fdf: Barre d'onglets du bas : le site sur téléphone reproduit exactement celle de l'app (rétraction en rond au défilement, verre clair ou sombre selon le téléphone, pastille dans le rond). Les valeurs (onglets, dimensions, seuils, durée, courbe, couleurs) sont partagées dans `@afro/common` et lues par les deux apps.
- 2514e13: App mobile : pendant une recherche, une barre compacte façon Airbnb remplace la pilule : flèche retour, résumé sur deux lignes (« Recherche en cours » et « Traiteur · Paris · 29 nov. · 150 invités ») et bouton Filtres. Le site affiche la même barre sur téléphone, en haut des résultats.
- 94fa4c0: Site sur téléphone : sur Favoris, Mes événements, Messages et Profil, une barre fine avec le titre de la page apparaît en fondu quand on fait défiler la page, et disparaît en remontant (« + » pour créer un événement sur Mes événements).
- 814f892: Événements du site : nouveau parcours « Créer un événement » en 5 étapes (type, date et lieu, invités, budget exact privé, prestations souhaitées), avec un récapitulatif et l'écran « Ton événement est prêt » qui mène aux prestataires à trouver. Le même parcours sert à modifier un événement, sur téléphone comme sur ordinateur.
- ca63081: Accueil : un feed de découverte façon Pinterest remplace l'accueil vitrine. La recherche guidée, des filtres collants (Tout, Mariage, Anniversaire, Baptême, Traiteur, Décoration…) et une grille de photos en colonnes, avec une transition douce au changement de filtre, les informations sur chaque photo le cœur des favoris une fois connecté, et une transition animée de la photo vers la fiche du prestataire au clic.
- 1db11c1: Fiche prestataire sur téléphone, comme dans l'app : plus de barre en haut, mais un en-tête fixe (Retour, Partager, Favoris) qui prend un fond au défilement et affiche le nom du prestataire quand son titre sort de l'écran, et un pied fixe avec le prix « À partir de » et « Demander un devis ».
- a094a39: Inscription : quand le back-end ne demande pas de confirmer l'email (Supabase avec « Confirm email » coupé, pendant la phase de dev), le site et l'app connectent tout de suite, sans écran du code. Les emails de code (inscription, mot de passe oublié) sont aussi aux couleurs de Wenzee.
- fda7322: Menu Hamburger d'un compte connecté réorganisé : Recherche, Favoris, Événements, Profil, puis Notifications et Langue, puis « Se déconnecter » en rouge (toujours avec sa confirmation).
- f771e28: « Mes événements » sur le site : puces À venir / En cours / Passés avec leur nombre, recherche par nom ou ville, nouvelle carte avec la période, la barre du budget et un menu ⋮ (Modifier, Supprimer) ; deux événements de démo (aujourd'hui et passé).
- efa26ac: Messagerie du site : le bouton « ⋮ » permet de choisir plusieurs discussions, puis de les marquer comme lues ou non lues, de les archiver (nouveau filtre « Archivées ») ou de les supprimer, sur téléphone comme sur ordinateur. Ces actions ne changent rien pour l'autre personne.
- 24a51df: Site sur téléphone : l'onglet « Connexion », les boutons « Se connecter » / « Créer un compte » des pages Événements et Messages et « Ajouter à un événement » (visiteur) ouvrent la même fenêtre de connexion et d'inscription que sur ordinateur.
- 9c1df48: Site : la connexion et l'inscription s'ouvrent dans une modal « Se connecter ou s'inscrire » depuis l'icône Profil et le menu Hamburger, sans quitter la page (onglets animés, confirmation du mot de passe, code à 6 chiffres, Google). Après la connexion, on reste sur la page.
- ca00988: Site : nouvelle navbar V2 (logo, Profil, Hamburger ; transparente en haut de page, blanche au défilement) et barre d'onglets du bas sur téléphone, comme dans l'app.
- 06328f2: Inscription : le formulaire demande aussi le nom (site : page et fenêtre d'inscription ; app : écran d'inscription).
- 83dc7fc: Événements du site : « Ajouter un prestataire » ouvre la vraie recherche, « pour cet événement » (sa ville, sa date et, depuis « Trouver », la famille). Un bandeau rappelle l'événement et chaque carte a un bouton « Ajouter » en un clic ; la fiche d'un prestataire ouverte depuis cette recherche propose « Ajouter à <événement> ». L'ancienne page « Ajouter un prestataire » redirige vers cette recherche.

### Patch Changes

- 00c2b28: Site : une fois connecté, l'avatar à côté du menu Hamburger ouvre directement le profil (« Mon compte »), sans menu intermédiaire.
- bfbacc8: Création d'un événement, étape Budget : le bloc « À définir » garde sa couleur normale (grisé, il semblait désactivé).
- a9ac4eb: « Mon événement » : la carte d'un prestataire n'affiche plus le badge « Ajouté » (il ressemblait à un bouton), la croix « Retirer » est en haut à droite sur téléphone, et toute la carte ouvre la fiche du prestataire.
- 20abce1: Création d'événement sur téléphone : la barre « Continuer » du bas se cache pendant la saisie, quand le clavier est ouvert, et revient dès qu'il se ferme. La touche « Suivant » du clavier passe à l'étape suivante.
- 4efd934: Site : retrait de composants, d'une dépendance et d'images jamais utilisés (aucun changement visible).
- c08eeb0: Site : dans le menu Hamburger d'un compte connecté, « Notre mission » est retirée et « Mon espace » devient « Se déconnecter » (avec une icône et une confirmation). Les espaces restent accessibles depuis le bouton de profil.
- bfbacc8: Profil du site sur téléphone : la carte « Mon activité » (Mes réservations, Mes avis) est retirée.
- 70d5ba6: Événements : après la création (« Voir mon événement ») ou une modification, le retour mène à « Mes événements » au lieu de rouvrir le parcours. Changer d'étape ne s'empile plus dans l'historique.
- 622f9a7: Site sur les vraies données : les rappels de démo (code 123456, « données fictives », comptes de démo absents de la base) disparaissent quand le site lit Supabase.
- cf390b4: Onglets, tri et statuts d'une demande : mêmes mots que l'app, écrits une seule fois ; le tri « Meilleures notes » devient « Mieux notés ».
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
