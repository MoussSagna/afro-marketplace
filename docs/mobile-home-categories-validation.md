# App mobile : grille « Explore nos catégories »

Demande de Mouss (29/11/2026) : remplacer les petites icônes rondes aux noms coupés par une grille de grandes tuiles
illustrées, d'après une maquette (852 × 1846). Refonte visuelle seulement.

## 1. Ce qui change

- `CategoriesSection` (nouveau) : titre, « Tout voir → » et grille de 2 lignes × 4 tuiles. `SearchHome` l'utilise.
- `categoryTiles.ts` (nouveau) : ordre et illustration de chaque tuile (clé = slug), coupe du nom, nombre de colonnes.
  Les catégories et leurs filtres viennent toujours de l'API.
- 7 illustrations dans `apps/mobile/assets/images/categories/illustrations/` (WebP transparent, 9 à 14 ko), cadre commun
  424 × 316. Les trois points sont dessinés en code.
- Navigation inchangée : une tuile ouvre `?categorie=<slug>&vue=resultats`, « Tout voir » ouvre `?vue=resultats`.

## 2. Choix de Mouss (29/11/2026)

- **Noms et ordre de la maquette, sur la grille seulement.** « Décoration & location », « Beauté & bien-être » et
  « Autres prestations » sont des textes de tuile (`home.categoryTiles`, fr et en). Les données, les filtres et le site
  gardent « Déco & location », « Beauté & soins » et « Services événementiels », et leur ordre.
- **Illustrations détourées de la maquette** : absentes du dépôt. Rien n'a été téléchargé.

## 3. Cycles (simulateurs iOS 27, Expo Go 58)

| Mesure à 390 px        | Maquette (ramenée à 390) | Rendu final |
| ---------------------- | ------------------------ | ----------- |
| Largeur d'une tuile    | 83                       | 81,5        |
| Hauteur d'une tuile    | 88                       | environ 98  |
| Écart entre les tuiles | 8                        | 8           |
| Marge de l'écran       | 17                       | 20          |
| Tente (la plus large)  | 63                       | environ 71  |
| Nom (taille de police) | environ 10               | 11          |

| Cycle | Constat                                                                | Correction                           |
| ----- | ---------------------------------------------------------------------- | ------------------------------------ |
| 1     | Composition conforme ; marge sous les noms plus petite que la maquette | Marge basse de la tuile : 10 → 12 px |
| 2     | Clair conforme, sombre lisible                                         | Aucune ; 3ᵉ cycle non nécessaire     |

| Format                      | Résultat                                                                     |
| --------------------------- | ---------------------------------------------------------------------------- |
| iPhone 390 × 844            | 4 colonnes, noms entiers, clair et sombre                                    |
| iPhone 430 × 932            | 4 colonnes, noms entiers                                                     |
| Largeur 360                 | 4 colonnes, noms entiers ; section limitée à 360 px sur iOS, **pas Android** |
| Texte agrandi (réglage iOS) | 2 colonnes, noms entiers                                                     |

4 colonnes tant que le plus long nom tient dans une tuile (compte aussi la taille du texte), sinon 2 (`tileColumns`).

## 4. Écarts et points ouverts

- **Tuiles un peu plus hautes et illustrations un peu plus grandes** que la maquette : noms en 11 px pour rester lisibles.
- **Marge de 20 px** (et non 17) : celle des rangées de l'accueil, que la grille doit aligner.
- **Accent rouille** : couleur `title-accent` de l'app ; la maquette est plus foncée.
- **Définition des illustrations** : environ 2× (taille de la maquette), agrandies. À remplacer par les originaux, sous
  les mêmes noms de fichiers.
- **Sombre** : fond `secondary`, car `muted` se confond avec la page. Enceintes et appareil photo y ressortent moins.
- **Android 360 × 800** : pas d'émulateur sur ce Mac, à voir sur téléphone.

## 5. Tests

`categoryTiles.test.ts` (ordre, catégorie inconnue, coupe des noms, colonnes) ; `searchHome.test.tsx` (8 tuiles, noms
entiers, navigation de chaque tuile) ; `filters.test.tsx` et `english.test.tsx` adaptés aux noms des tuiles.

Captures : `docs/screenshots/mobile-home-categories/` le temps de la relecture, **supprimées avant la PR** (règle de Mouss).
