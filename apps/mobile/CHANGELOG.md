# @afro/mobile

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
