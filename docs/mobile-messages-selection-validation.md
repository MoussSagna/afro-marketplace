# App mobile : mode sélection de la messagerie (report M-10)

PR 3 de la demande du 10/12/2026 (PR 1 : serveur, #138 ; PR 2 : site, #139). Périmètre : `apps/mobile`, plus 3 textes
dans `@afro/common` (i18n). `apps/web` n'est pas touché. Même comportement et mêmes textes que le site.

## 1. Le parcours

- **Entrer** : « ⋮ » à droite de l'en-tête → « Choisir des discussions » ; ou appui long sur une conversation (elle
  est cochée d'emblée). Pas d'haptique : l'app n'en utilise pas encore.
- **Mode sélection** : cases rondes, « Annuler » / « N sélectionnée(s) » / « Toutes » (« Aucune » quand tout est
  coché). Les pastilles restent ; la sélection ne garde que les lignes affichées. Android : « retour » en sort.
- **Barre d'actions** à la place de la barre d'onglets : Lu, Non lu, Archiver (Désarchiver dans « Archivées »),
  Supprimer (rouge). Grisée tant que rien n'est coché, et pendant l'envoi.
- **Après** : un seul appel au serveur, toast de 3 s (« 2 discussions archivées »), sortie du mode sélection, la barre
  d'onglets revient. Erreur : toast « Impossible de modifier ces discussions. Réessaie. », la sélection reste.
- **Supprimer** : `ConfirmModal` « Supprimer 2 discussions ? ».
- **Archivées** : dernière pastille ; une archivée n'apparaît que là. Tout archivé : « Toutes tes discussions sont
  archivées » + « Voir les archivées ».

## 2. Validation visuelle (simulateur iOS 27, Expo Go 58)

Captures prises avec un paramètre **temporaire** dans l'adresse (connexion de démo, thème, langue, pastille, nombre de
cases cochées), retiré ensuite : le simulateur n'a pas d'outil pour toucher l'écran. Le rond bleu en haut à droite est
le bouton d'Expo Go (il cache « Toutes » sur les captures), absent de l'app. Captures non commitées.

| Capture                         | Constat                                                               | Correction                                              |
| ------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------- |
| Menu « ⋮ »                      | Conforme                                                              | —                                                       |
| Mode sélection, 2 cochées       | Conforme ; barre d'actions à la place exacte de la barre d'onglets    | —                                                       |
| Liste pendant un rechargement   | **La liste sautait vers le bas** (roue de rafraîchissement invisible) | La roue ne tourne que si on a tiré                      |
| Confirmation de suppression     | Conforme                                                              | —                                                       |
| Tout archivé, pastille « Tous » | **« Pas encore de messages / Trouver un prestataire »** : trompeur    | État « Toutes tes discussions sont archivées » + bouton |
| Archivées, 2 cochées            | Conforme ; « Désarchiver » à la place d'« Archiver »                  | —                                                       |
| Thème sombre + anglais          | Conforme (« 2 selected », « Unarchive », « Delete 1 chat? »)          | —                                                       |

## 3. Point ouvert

La confirmation dit « de **votre** messagerie » (texte de la maquette, partagé avec le site) alors que l'app tutoie :
question n° 81.
