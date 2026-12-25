# Données de démo

Construites par `buildSeed(now)` (`packages/common/src/mocks/seed/`). Dates relatives au jour du lancement.

## Comptes de démo (page de connexion du lot 2)

> Les boutons « Se connecter : … » ne s'affichent **pas** sur le site de production (`VERCEL_ENV=production`,
> depuis le 11/12/2026). En prod démo, on s'y connecte par e-mail + `Wenzee2026` (ex. `admin@example.com`).

| Compte                            | id                      | Rôles          | Ce qu'il permet de montrer                                                                            |
| --------------------------------- | ----------------------- | -------------- | ----------------------------------------------------------------------------------------------------- |
| Aïssatou Ndiaye, cliente          | `user-aissatou`         | client         | Une demande dans chaque statut, une réservation à venir, un avis à laisser                            |
| Mamadou Sow, « Saveurs de Dakar » | `user-saveurs-de-dakar` | provider       | Demandes reçues (en attente, devis envoyé, réservée, annulée), agenda                                 |
| Nadia, admin                      | `user-admin`            | client + admin | Profils à valider, signalements ouverts                                                               |
| Khadija Sow, nouvelle prestataire | `user-khadija`          | provider       | Compte prestataire sans profil : pour tester l'onboarding (créer son profil, l'envoyer en validation) |

Jeton de démo : `demo:<id>` (en-tête `Authorization: Bearer demo:user-aissatou`).

Connexion par email (lot M5, app mobile) : chaque compte a le mot de passe **`Wenzee2026`** (`DEMO_PASSWORD`, table
`credentials`). Le code de vérification reçu « par email » est **toujours `123456`** (`DEMO_OTP_CODE`) ; aucun email
n'est envoyé. Une inscription crée un vrai compte client dans la base de démo (nom « - » en attendant le lot M12).

## Contenu

- **37 prestataires** en Île-de-France : 33 publiés, 1 `pending_review` (Kompa Vibes Haïti), 1 `changes_requested`
  (Togo Traiteur Express), 1 `paused` (Atelier Kente), 1 `draft` incomplet (Saveurs du Bénin).
- **58 catégories : 8 groupes et 50 sous-catégories** (`mocks/seed/catalogue.ts`), traduites et adaptées à la France
  d'après le méga-menu d'un annuaire américain de prestataires afro (capture envoyée par Mouss le 25/11/2026) :
  Organisation & lieux, Traiteur & boissons, Mode & tenues, Déco & location, Musique & animation, Beauté & soins,
  Photo & vidéo, Services événementiels. Ajouts « France » : food trucks, location de tenues, humour, speakers,
  attache de foulard (gélé, moussor). Les anciens identifiants de sous-catégories (`cat-caterer`, `cat-dj`…) sont
  gardés ; les slugs des groupes ont changé (`nourriture` → `traiteur-boissons`, `spectacle` → `musique-animation`,
  `beaute` → `beaute-soins`, `decoration` → `deco-location` ; `conference` a disparu, les speakers sont dans
  Musique & animation).
- Chaque groupe a au moins un prestataire publié (test `search.test.ts`). 11 prestataires ajoutés le 25/11/2026 pour
  les nouvelles sous-catégories : Jour J by Mariama (wedding planner), Salle Les Baobabs (salle + matériel),
  Bissap Bar (cocktails), Couture Wax Kadiatou, Perles de Saba, Fleurs d'Abidjan, Gélé & Glam, Studio Sankofa
  (photo/vidéo), Selfie Box Ambiance (photobooth), Akwaaba Services (serveurs, sécurité), Prestige Cars Mariage.
  Beaucoup de sous-catégories restent vides (ex. Agences de voyage, Habillage de sol) : la page affiche alors
  « aucun résultat ».
- Photos : `picsum.photos` (images génériques, à remplacer par de vraies photos plus tard).
- Avis : chaque prestataire a un historique de réservations terminées avec avis ; note moyenne recalculée.
- Prestataire « Sur devis » (sans prix) : Awa Diallo, conférencière.

## Scénarios d'Aïssatou

| Prestataire      | Statut      | Détail                                                                                           |
| ---------------- | ----------- | ------------------------------------------------------------------------------------------------ |
| Saveurs de Dakar | `pending`   | Mariage dans 75 jours                                                                            |
| Compagnie Akwaba | `quoted`    | Devis v1 `superseded`, v2 `sent` ; un message avec un numéro masqué                              |
| DJ Makossa Vibes | `accepted`  | Réservation `confirmed` dans 20 jours ; numéro du DJ visible (après réservation), message non lu |
| Douceurs Créoles | `accepted`  | Réservation `completed` il y a 10 jours, **sans avis**                                           |
| Kinshasa Groove  | `declined`  | Avec motif                                                                                       |
| Fatou Gâteaux    | `expired`   |                                                                                                  |
| Glow by Aminata  | `cancelled` | Annulée par la cliente                                                                           |

## Événements d'Aïssatou (planificateur)

Les quatre filtres de « Mes événements » ont du contenu : 2 à venir, 1 en cours (le jour même), 1 passé. Le mariage
a un budget exact (15 000 €, rien d'engagé : barre à 0 %), l'anniversaire des 30 ans n'en a pas (« Ajouter un
budget »). Les dates sont en UTC (`day(0)`) ; le site lit le jour à Paris : entre minuit à Paris et minuit UTC,
« Soirée entre amies » apparaît dans « Passés ».

| Événement                                       | Date            | Lieu                          | Prestataires (statut calculé)                                                                                                                               |
| ----------------------------------------------- | --------------- | ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Mariage de Aïssatou (`evt-mariage-aissatou`)    | dans 75 jours   | Paris 75011, 150 invités      | Saveurs de Dakar (Devis demandé : sa vraie demande en attente), Compagnie Akwaba (Devis reçu : son devis v2), Wax & Wedding Déco et Studio Sankofa (Ajouté) |
| Anniversaire 30 ans (`evt-anniversaire-30-ans`) | dans 178 jours  | Saint-Denis 93200, 80 invités | DJ Makossa Vibes, Douceurs Créoles, Selfie Box Ambiance (Ajouté)                                                                                            |
| Soirée entre amies (`evt-soiree-amies`)         | aujourd'hui     | Paris 75018, 25 invités       | Aucun (budget exact 800 € : barre à 0 %) — filtre « En cours »                                                                                              |
| Les 60 ans de maman (`evt-anniversaire-maman`)  | il y a 10 jours | Paris 75018, 40 invités       | Douceurs Créoles (la réservation terminée du scénario 4 : devis accepté de 150 €) — filtre « Passés », « Budget final : 150 € »                             |

### Invités du mariage

14 invités sur « Mariage de Aïssatou » (onglet « Invités ») : 8 confirmés, 4 en attente, 2 déclinés ; 17 personnes
attendues (dont 4 enfants) pour 150 invités prévus. Groupes Famille Ndiaye, Famille du marié, Amis, Collègues ;
des invités sans e-mail ou sans téléphone, un numéro sénégalais (Rokhaya Sy), des régimes alimentaires.

### Budget par poste

« Mariage de Aïssatou » : 14 500 € répartis sur 15 000 € (traiteur 6 000, lieux 3 000, musique, déco et tenues 1 500 chacun,
photo 1 000), aucune dépense. « Anniversaire 30 ans » n'a pas de budget total.

### Checklist

« Mariage de Aïssatou » : liste proposée commencée il y a 10 jours (mairie, dot, soirée dansante) et deux tâches ajoutées.
23 tâches, 7 faites (dont le budget et les invités, cochées toutes seules), 1 en retard, 3 à faire maintenant.
« Anniversaire 30 ans » n'a pas de checklist : on y voit la liste proposée.

### Besoins publiés

- « DJ afro pour notre soirée de mariage » (`need-dj-mariage`, 400 à 700 €) : 2 propositions, DJ Makossa Vibes (550 €) et
  Afro Beats by Kofi (450 €).
- « Buffet sénégalais pour un anniversaire » (`need-buffet-anniversaire`, budget caché) : aucune proposition. C'est
  l'opportunité que voit Saveurs de Dakar.

## Côté Saveurs de Dakar

Demandes reçues d'Aïssatou (`pending`), Kévin (`pending`), Ibrahim (`quoted`, client pro), Grace (réservation
`confirmed` dans 10 jours, message non lu avec numéro visible), Sophie (réservation `cancelled`).
Dates bloquées à la main : dans 15 et 16 jours. `maxBookingsPerDay = 2`.

## Réinitialiser

- Dans le navigateur, les données sont gardées dans le `localStorage` (clé `afro-marketplace:mock-db:v2`).
  Pour repartir de zéro : menu du compte → « Réinitialiser les données de démo » (ou vider le localStorage).
- **Si tu changes la forme des données** (schéma) **ou le contenu du seed** (catégories, prestataires), incrémente
  `DEFAULT_STORAGE_KEY` dans `mocks/db.ts` : sinon les navigateurs qui ont déjà une sauvegarde valide gardent
  l'ancien jeu de données (passé en `v2` le 25/11/2026 pour les nouvelles catégories).
- Dans les tests web, la base est réinitialisée après chaque test.
