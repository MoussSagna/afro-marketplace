# Modal « Se connecter ou s'inscrire » : validation visuelle (06/12/2026)

User story de Mouss (V2) avec maquette. Méthode : [`agents/conventions.md`](../agents/conventions.md), « Validation
visuelle ». Captures prises en local avec Playwright (1672 × 941 comme la maquette, 1440 × 900, iPhone 13),
**non commitées**.

## Mesures

| Élément                    | Maquette                                             | Rendu                                                                                             |
| -------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Largeur (ordinateur)       | 580 à 620 px                                         | 600 px, centrée (écart au centre ≤ 1 px)                                                          |
| Largeur (téléphone 390 px) | écran − 32 px                                        | 358 px, marges de 16 px (ou zones de sécurité si plus grandes)                                    |
| Coins                      | 24 px                                                | 24 px (`rounded-3xl`)                                                                             |
| Hauteur                    | selon le contenu                                     | 787 px (connexion), 797 px (inscription) ; défile dedans si l'écran est trop bas                  |
| Logo                       | symbole seul, centré                                 | `wenzee-symbole.svg` (fichier de la marque, déjà dans l'app), 56 px de haut (44 px sur téléphone) |
| Champs                     | pilules, icône à gauche                              | 54 px, `rounded-full`, icônes Lucide, œil pour le mot de passe                                    |
| Onglet actif               | fond blanc, ombre, trait orange                      | idem, trait `ochre` de 3 px ; le fond glisse d'un onglet à l'autre (Motion `layoutId`)            |
| Animation                  | 200 à 300 ms ; voile 0 → 1 ; modal 0 → 1 et 0,96 → 1 | 240 ms, sans rebond ; rien avec « réduire les animations »                                        |

## Cycles

1. Première intégration : conforme, sauf le symbole un peu petit sur ordinateur (≈ 42 px contre ≈ 50 px).
2. Symbole passé à 56 px (`sm:h-14`). Plus d'écart à corriger.

## Écarts assumés (décisions de Mouss ou contraintes)

- **Pas de « Se souvenir de moi »** : la session est toujours gardée, une case serait factice (question n° 69).
- **Pas de champ « Nom »** : l'API d'inscription ne le prend pas (question n° 68). En plus de la maquette :
  confirmation du mot de passe, règles du mot de passe cochées en direct et case des conditions (exigée par l'API).
- **Pas de bouton Apple** : la connexion Apple n'existe pas encore (question n° 70). Google est branché.
- **Bouton principal terre** (`primary`) au lieu de l'orange de la maquette : seule couleur du thème qui garde un
  contraste AA avec un texte blanc (question n° 71).
- **Libellés des champs** lus par les lecteurs d'écran seulement (le texte d'exemple les remplace à l'écran, comme la
  maquette).
- **En plus** : une ligne « Version de démonstration : comptes de test » (vers `/connexion`), choix de Mouss.
