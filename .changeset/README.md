# Changesets : les numéros de version de Wenzee

Ce dossier contient les « changesets » : un petit fichier Markdown par changement, qui dit **quel type** de
changement c'est et **une phrase** pour le décrire. Au moment d'une mise en production, ils sont transformés en
nouveau numéro de version et en entrées de `CHANGELOG.md`, puis effacés.

- Ajouter un changeset dans une PR vers `dev` : `pnpm changeset` (questions dans le terminal).
- Mode **fixed** (`config.json`) : tous les paquets `@afro/*` gardent **la même version**.
- Le processus complet est décrit dans [`agents/commandes.md`](../agents/commandes.md), section « Versions et releases ».

Documentation officielle : https://changesets.dev
