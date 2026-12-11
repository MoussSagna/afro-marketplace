# Validation visuelle : mode sélection de la messagerie (10/12/2026)

Maquette : écran « Messages (liste) » (bouton « ⋮ » → « Choisir des discussions »). Captures prises par Playwright
(`e2e/messages-selection.spec.ts`, jointes au rapport), au format iPhone 13 (390 × 844) et ordinateur (1280 × 720).
Aucune image dans le dépôt.

## Mesures et repères

| Élément         | Maquette                                                    | Rendu                                                       |
| --------------- | ----------------------------------------------------------- | ----------------------------------------------------------- |
| Bouton « ⋮ »    | rond 44 px, fond sable, à droite de la loupe                | identique (`size-11`, `bg-muted`)                           |
| Menu            | carte blanche, rayon 16 px, ombre, icône case + texte 15 px | identique (`rounded-2xl`, ombre de la maquette)             |
| En-tête         | « Annuler » / titre centré 18 px / « Toutes », terre        | identique ; 15 px sur ordinateur (colonne de 18rem)         |
| Case ronde      | 24 px, bord #b9987a, cochée : terre + coche blanche         | identique                                                   |
| Ligne cochée    | fond #fbf0e3                                                | identique                                                   |
| Barre d'actions | fond blanc, filet en haut, ombre                            | identique, 4 actions icône + texte (la maquette en avait 2) |

## Écarts corrigés

1. Le toast de l'action précédente passait par-dessus le panneau de confirmation et cachait son titre : il est fermé à
   l'ouverture de la confirmation.
2. Sur ordinateur, « 2 sélectionnées » était coupé dans la colonne de gauche : en-tête compact (15 px).
3. Captures prises pendant les fondus (menu, couleur des cases) : attente de 400 ms avant chaque capture.

## Écarts restants

- La maquette a deux boutons texte (« Marquer comme lu », « Marquer non lu ») ; la demande en ajoute deux
  (Archiver, Supprimer) : quatre boutons icône + petit texte.
- Sur une liste courte (filtre « Archivées »), le pied de page du site apparaît sous la liste : comportement déjà
  présent avant cette PR.
