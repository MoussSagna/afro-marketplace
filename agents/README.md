# Dossier `agents/` : la mémoire du projet

Ce dossier rassemble tout ce qu'un agent (ou un humain) doit savoir avant de toucher au code.
Il est lu en premier : `AGENTS.md` et `CLAUDE.md` à la racine y renvoient.

> **Règle d'or : ces fichiers sont tenus à jour dans la même PR que le code.**
> Une PR qui change une décision, une convention, une commande ou l'avancement d'un lot
> met à jour le fichier concerné. Au minimum, chaque PR met à jour [`avancement.md`](avancement.md).

## Par où commencer

| Fichier                                                          | Contenu                                                                                                                      | Quand le lire                                   |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| [`produit.md`](produit.md)                                       | Le projet, les décisions produit validées, le périmètre du MVP, le vocabulaire                                               | Toujours                                        |
| [`avancement.md`](avancement.md)                                 | État des lots, PR ouvertes, prochaines étapes, questions en suspens                                                          | Toujours                                        |
| [`architecture.md`](architecture.md)                             | Monorepo, `packages/common`, app web, mocks, comment ajouter une route                                                       | Avant de coder                                  |
| [`conventions.md`](conventions.md)                               | Langue, nommage, montants, dates, tests exigés, Git et PR                                                                    | Avant de coder                                  |
| [`questions-ouvertes.md`](questions-ouvertes.md)                 | Décisions reportées et questions à impact : choix actuel, impact, échéance                                                   | Avant de toucher à une fonctionnalité concernée |
| [`archives/`](archives/)                                         | Ancien historique d'`avancement.md` (avant le 06/12/2026) et questions tranchées sorties de `questions-ouvertes.md`          | Seulement pour un sujet ancien                  |
| [`regles-metier.md`](regles-metier.md)                           | Les 9 règles métier et la fonction qui implémente chacune                                                                    | Avant de toucher à `rules/` ou aux handlers     |
| [`donnees-demo.md`](donnees-demo.md)                             | Comptes de démo, scénarios du seed, comment réinitialiser                                                                    | Pour tester ou écrire un test                   |
| [`commandes.md`](commandes.md)                                   | Commandes utiles et pièges de l'environnement                                                                                | Pour lancer, tester, déboguer                   |
| [`tests-manuels-back-end.md`](tests-manuels-back-end.md)         | Liste des essais à la main du back-end Supabase, avec cases à cocher                                                         | Avant de valider le back-end                    |
| [`sprint-mobile.md`](sprint-mobile.md)                           | Plan de l'app mobile : sprints, lots M0 → M16, stack et tests                                                                | Avant de toucher à `apps/mobile`                |
| [`reports-mobile.md`](reports-mobile.md)                         | Nouveautés du site à reporter plus tard dans l'app mobile                                                                    | Après une PR du site ; avant un lot mobile      |
| [`v2-organisation-evenements.md`](v2-organisation-evenements.md) | Vision V2 (06/12/2026) : site façon app, invités, checklist, budget, lien d'invitation, comptes client / prestataire séparés | Avant de commencer la V2                        |
| [`../docs/V2/ROADMAP-V2.md`](../docs/V2/ROADMAP-V2.md)           | Feuille de route V2 (17/12/2026) : piliers, phases, modèle cible, KPIs, décisions D1 à D20                                   | Avant de commencer un lot V2                    |
| [`conception/`](conception/)                                     | Les 5 documents de conception validés (parcours, modèle, architecture, découpage, back-end Supabase)                         | Pour le détail d'un écran ou d'une entité       |

## Qui est Mouss

Le porteur du projet. Développeur React (TypeScript, Vite, Tailwind), plus débutant sur l'architecture
d'application : **explique tes choix de façon pédagogique**, en français, sans jargon inutile.
Il veut des tests unitaires **et** fonctionnels pour chaque fonctionnalité.

## Les documents de conception

Ils sont copiés dans `conception/` (source : les fichiers du projet, `etape-1` à `etape-4` ; le n° 5, stratégie back-end, est écrit directement ici).
S'ils sont modifiés côté projet, recopie-les ici. Ils décrivent la cible ; quand le code s'en écarte
volontairement, note l'écart dans `avancement.md` (section « Écarts assumés »).
