# Refonte de l'espace prestataire du site : les sprints

Demande de Mouss (15/12/2026) : refaire l'espace prestataire du site d'après la maquette
(`/mnt/project-files/maquette-espace-pro/` : menu latéral brun, cartes), **une page par sprint**, une PR par sprint.
Ordre : **le site sur ordinateur d'abord**, puis **le site sur téléphone**. L'app mobile viendra plus tard.

## Site sur ordinateur

| Sprint | Page                                                                                         | État                 |
| ------ | -------------------------------------------------------------------------------------------- | -------------------- |
| 1      | Menu latéral + tableau de bord (chiffres, demandes récentes, prochaines dates, performances) | ✅ #172 (15/12/2026) |
| 2      | Demandes reçues : onglets, recherche, tri, bouton « Faire un devis »                         | ✅ #173 (15/12/2026) |
| 3      | Détail d'une demande (et formulaire de devis)                                                | ✅ #174 (15/12/2026) |
| 4      | Réservations : nouvelle page (à venir, passées, annulées)                                    | ✅ #175 (15/12/2026) |
| 5      | Ma page publique : aperçu avec bandeau, copier le lien, modifier                             | ✅ #177 (16/12/2026) |
| 6      | Agenda : devis en attente affichés, jours bloqués                                            | ✅ #180 (16/12/2026) |
| 7      | Messages : refonte de la messagerie du prestataire (ajout de Mouss, 16/12/2026)              | ✅ PR (16/12/2026)   |

Hors sprint (16/12/2026) : **menu latéral rétractable** (ouvert 280 px / réduit 76 px aux icônes, infobulles,
état gardé dans le navigateur), demande de Mouss, #178.

## Site sur téléphone

Les mêmes pages, une par sprint, après les sprints ordinateur (la barre d'onglets du bas existe déjà depuis le
15/12/2026).

Chaque sprint commence par une maquette téléphone validée par Mouss (16/12/2026 : « je vais refaire la refonte
d'abord »). L'ordinateur ne bouge pas.

| Sprint | Page                                        | État                                                                                        |
| ------ | ------------------------------------------- | ------------------------------------------------------------------------------------------- |
| T1     | Tableau de bord (`/pro`)                    | Fait (16/12/2026), maquette `maquette-espace-pro/telephone-tableau/`, question n° 98        |
| T2     | Demandes reçues (`/pro/demandes`)           | Fait (16/12/2026), maquette `maquette-espace-pro/telephone-demandes/`, question n° 99       |
| T3     | Détail d'une demande (`/pro/demandes/:id`)  | Fait (17/12/2026), maquette `maquette-espace-pro/telephone-detail/`, question n° 100        |
| T4     | Réservations (`/pro/reservations`)          | Fait (17/12/2026), maquette `maquette-espace-pro/telephone-reservations/`, question n° 101  |
| T5     | Agenda (`/pro/agenda`)                      | Fait (17/12/2026), maquette `maquette-espace-pro/telephone-agenda/`, question n° 102        |
| T6     | Messages (`/pro/messages`)                  | Fait (17/12/2026), maquette `maquette-espace-pro/telephone-messages/`, question n° 103      |
| T7     | Ma page publique (`/pro/ma-page`)           | Fait (17/12/2026), maquette `maquette-espace-pro/telephone-page-publique/`, question n° 104 |
| App    | Report des sprints T1 à T7 sur l'app mobile | Plus tard (demande de Mouss, 17/12/2026)                                                    |

## Plus tard

- Cloche des notifications (avec les e-mails prestataire : nouvelle demande, devis accepté).
- Mise en avant payante (carte « Booste ta visibilité », aujourd'hui « Bientôt disponible »).
- Statistiques calculées par Supabase (aujourd'hui calculées côté client).
- App mobile : reprendre les pages une fois le site fini.
