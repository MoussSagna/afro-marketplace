# Accueil V2 : feed de découverte, validation visuelle

Demande de Mouss du 06/12/2026 : l'accueil sur ordinateur devient un feed de photos façon Pinterest Explore / Behance.
Captures Playwright prises en local (non commitées), sur la version construite avec les données de démo.

> **Maquette** : la demande cite « la maquette fournie », mais aucune image n'était jointe ni présente dans le projet.
> La comparaison s'est faite avec les consignes écrites (zones, dimensions, couleurs, animations). À refaire avec la
> maquette dès qu'elle est disponible.

## Ce qui est construit

| Zone      | Réalisation                                                                                                                                                       |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Navbar    | Navbar V2 existante, inchangée (logo, Profil, Hamburger). Sur l'accueil : collante, transparente en haut puis blanche avec ombre au défilement                    |
| Recherche | La recherche guidée d'origine (« Quoi ? / Où ? / Quand ? »), inchangée, et sa version compacte dans la navbar au défilement                                       |
| Filtres   | 11 pilules sur une ligne, défilement horizontal sans barre ; inactives sable clair (`muted`) texte brun, active brun profond texte ivoire                         |
| Feed      | Masonry 4 colonnes à 1440 px, 5 à 1920 px, 3 à 1024 px, 2 sur téléphone ; écarts de 18 px ; coins de 16 px ; formats 3/4, 2/3, 1/1, 4/3                           |
| Carte     | Photo (`object-fit: cover`), infos toujours visibles en bas (nom, catégorie · ville, note) ; zoom de 4 % au survol ; cœur translucide seulement une fois connecté |

## Mesures

| Mesure                                   | 1440 × 900                         | 1920 × 1080           |
| ---------------------------------------- | ---------------------------------- | --------------------- |
| Colonnes                                 | 4                                  | 5                     |
| Largeur du contenu                       | 1360 px (marges de 40 px)          | 1680 px (max 1760 px) |
| Largeur d'une colonne                    | ≈ 327 px                           | ≈ 322 px              |
| Filtres sur une ligne                    | oui (icônes masquées sous 1536 px) | oui, avec icônes      |
| Haut des filtres collés (navbar visible) | 72 px                              | 72 px                 |
| Haut des filtres collés (navbar cachée)  | 0 px                               | 0 px                  |
| Décalage cumulé de mise en page (CLS)    | 0,0008 (chargement + 2 filtres)    | 0,0005                |

## Transition au changement de filtre

Séquence mesurée à 1440 px (« Tout » → « Décoration ») :

| Temps  | État                                                                   |
| ------ | ---------------------------------------------------------------------- |
| 40 ms  | Pilule active ; le feed actuel commence à s'estomper                   |
| 120 ms | Feed actuel à ≈ 40 % (les nouveaux résultats se chargent)              |
| 220 ms | Ancien feed parti ; nouvelle grille calculée, premières cartes entrent |
| 340 ms | Cartes en place une à une (montée de 18 px, échelle 0,97 → 1)          |
| 900 ms | Tout est posé                                                          |

Pas de flash blanc (fond des cartes `muted`, images déjà en cache), pas d'anciennes cartes mêlées aux nouvelles
(`AnimatePresence mode="wait"`), pas de rebond (courbe `ease-out`).

## Écarts relevés et corrections (3 cycles)

1. **Cycle 1** : filtres coupés à 1440 px (« Autres prestations » hors champ) ; fond des filtres collants limité à la
   largeur du contenu à 1920 px ; en changeant de filtre loin dans le feed, la première rangée passait sous les
   filtres (la navbar réapparaît en remontant).
2. **Cycle 2** : fond pleine largeur (ombre de 100vmax découpée, sans défilement horizontal) ; remontée calculée avec
   la hauteur de la navbar + celle des filtres. Filtres encore coupés de ≈ 110 px à 1440 px.
3. **Cycle 3** : icônes des pilules seulement dès 1536 px ; les 11 filtres tiennent sur une ligne à 1440 px.

## Retours de Mouss (06/12/2026)

- Recherche remise **comme avant** (la pilule « Quoi ? / Où ? / Quand ? », pas de nouveau champ).
- Pas de cœur sans être connecté.
- Les informations sont affichées directement sur les cartes, plus seulement au survol.
- Les panneaux de la recherche (« Quoi ? », « Où ? », calendrier) passaient **sous** les filtres collants (même niveau
  `z-30`) : la recherche est maintenant au niveau 35, entre les filtres (30) et la navbar (40). Test e2e ajouté.
- La recherche compacte de la navbar se refermait aussitôt ouverte : la navbar de l'accueil est maintenant
  **collante** (et non plus fixe sur la photo du hero), donc la grande recherche, en se dépliant, agrandissait la barre
  et poussait la page ; le navigateur corrigeait le défilement et la recherche, qui se ferme au défilement, se
  refermait. Sur une barre collante, elle se déplie maintenant **par-dessus** la page (`Navbar.tsx`, calque
  `absolute top-full`) ; le trait de progression est masqué pendant qu'elle est ouverte. Barre fixe (fiche prestataire) :
  inchangée. Test e2e ajouté. En plus, deux causes plus rares du même saut :
  - le focus du champ pendant le dépliage faisait défiler la page (`focus({ preventScroll })` pour la pilule de l'en-tête) ;
  - Motion, en mesurant `height: auto`, remettait parfois la page à une ancienne position (≈ 420 px plus haut) :
    posée par-dessus la page, la recherche n'anime plus sa hauteur (`ExpandedSearch floating` : fondu et léger zoom).
- **Transition au clic sur une carte** : View Transitions du navigateur (`viewTransition` de React Router). La photo de
  la carte s'agrandit jusqu'à la couverture de la fiche (photo, dégradés et nom compris) en 450 ms, le reste de la page
  en fondu ; « Retour » la rejoue à l'envers. La fiche est préchargée au survol ou au focus de la carte
  (`usePrefetchProvider`) pour être prête au moment de la transition. Navigateur sans View Transitions : navigation
  normale ; « réduire les animations » : aucune animation. Nom partagé : `PROVIDER_COVER_TRANSITION`
  (`src/lib/viewTransitions.ts`), styles dans `index.css`.

## Écarts restants (documentés)

- **Photos de démo** : picsum.photos (paysages, objets), pas de vrais événements afro (question ouverte n° 67).
- **Une photo par prestataire** (≈ 34) : le feed est court ; un vrai flux de réalisations demanderait une opération API
  (question ouverte n° 66).
- **Fin du feed** : comme tout masonry, les colonnes finissent à des hauteurs différentes (au plus une photo d'écart).
- **Navbar** : la consigne parlait de coins arrondis ; la navbar V2 existante est pleine largeur sans coins, gardée
  telle quelle (consigne « conserver les dimensions et comportements déjà implémentés »).
