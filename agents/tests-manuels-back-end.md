# Tests manuels du back-end Supabase (S1 → S11b)

Le 03/12/2026. Rien n'a encore été essayé à la main depuis le début du back-end : cette liste reprend **tout** ce
que les PR S1 à S11b ont branché sur Supabase, dans l'ordre où le tester. Les tests automatiques passent (tests SQL,
tests de contrat, Playwright contre Supabase local), mais rien ne remplace un vrai essai.

**Comment l'utiliser** : coche `[x]` chaque ligne qui marche. Quand une ligne ne marche pas, note dessous ce que tu
vois (capture, message d'erreur, page) et envoie-le moi : je corrige.

Comptes de démo (mot de passe pour tous : `Wenzee2026`) :

| Compte           | Email                         | Rôle                    |
| ---------------- | ----------------------------- | ----------------------- |
| Aïssatou         | `aissatou.ndiaye@example.com` | cliente                 |
| Saveurs de Dakar | bouton « comptes de démo »    | prestataire (traiteur)  |
| Admin            | `admin@example.com`           | administrateur          |
| Ibrahim          | `ibrahim.kone@example.com`    | client sans réservation |

Le plus simple : la page `/connexion` a des boutons « Se connecter : … » pour les comptes de démo.

---

## Partie 0 : les réglages (à faire une fois)

Deux façons de tester. Commence par **A** (rien à configurer en ligne), puis fais **B** quand A marche.

### A. Sur ton Mac, avec Supabase local

Il faut **Docker Desktop** lancé.

- [ ] `pnpm install` à la racine, puis `pnpm db:start` (la 1re fois, quelques minutes de téléchargement).
      **Attendu** : la commande finit sans erreur et affiche des adresses (`API URL`, `Mailpit URL`…).
- [ ] `pnpm exec supabase status` : note `API_URL` (http://127.0.0.1:54321) et `PUBLISHABLE_KEY` (`sb_publishable_…`).
- [ ] Crée `apps/web/.env.development.local` avec ces trois lignes (la clé : celle notée plus haut) :

```
VITE_USE_MOCKS=false
VITE_SUPABASE_URL=http://127.0.0.1:54321
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

- [ ] `pnpm --filter @afro/web dev`, ouvre le site.
      **Attendu** : l'accueil affiche les prestataires de démo (photos, notes) ; pas de page vide ni d'erreur rouge.
- [ ] Ouvre **Mailpit** : http://127.0.0.1:54324. C'est la boîte mail locale : les codes à 6 chiffres y arrivent
      (aucun vrai email ne part en local).
- [ ] Pour revenir aux données fictives : supprime `.env.development.local` (ou mets `VITE_USE_MOCKS=true`).
- [ ] Pour repartir d'une base propre à tout moment : `pnpm db:reset`.

### B. En ligne, avec wenzee-staging (le site `dev` sur Vercel)

Le guide détaillé est dans [`commandes.md`](commandes.md), section « Mettre `dev` sur Supabase staging ». En résumé :

- [ ] **GitHub** → Settings → Secrets and variables → Actions : variable `SUPABASE_STAGING_REF`, secrets
      `SUPABASE_ACCESS_TOKEN` et `SUPABASE_STAGING_DB_PASSWORD`. **Jamais** dans un message ni dans le dépôt.
- [ ] **GitHub** → Actions → « Base staging » → Run workflow, case « données de démo » **cochée** (une seule fois).
      **Attendu** : le travail est vert. S'il est rouge, envoie-moi le message d'erreur (copie du log).
- [ ] **Supabase** → Table Editor : les tables `profiles`, `provider_profiles`, `quote_requests`… contiennent des lignes.
- [ ] **Supabase** → Authentication : code OTP de 6 chiffres, modèles d'emails recopiés depuis `supabase/templates/`,
      Site URL = l'adresse du site `dev`.
- [ ] **Vercel** → Environment Variables, _Preview_, branche `dev` : `VITE_USE_MOCKS=false`, `VITE_SUPABASE_URL`,
      `VITE_SUPABASE_PUBLISHABLE_KEY` (clé **publique**), puis Redeploy de `dev`.
- [ ] Ouvre le site `dev`. **Attendu** : l'accueil affiche les prestataires de démo.

> Sur staging, les emails sont envoyés par Supabase lui-même : **très peu par heure**, et seulement vers les adresses
> des membres de ton équipe Supabase. Pour les tests d'inscription, utilise **ton** adresse email.

---

## 1. Comptes et connexion (S2)

- [ ] `/connexion` → « Se connecter : Aïssatou, cliente ». **Attendu** : arrivée sur `/espace/demandes`, avec ses demandes.
- [ ] Recharge la page (F5). **Attendu** : toujours connectée.
- [ ] Menu du compte → Se déconnecter. **Attendu** : retour à l'accueil, bouton « Se connecter » visible.
- [ ] `/connexion` avec `aissatou.ndiaye@example.com` / `Wenzee2026` dans le formulaire. **Attendu** : connectée.
- [ ] Même email avec un mauvais mot de passe. **Attendu** : « Email ou mot de passe incorrect. »
- [ ] **Inscription** : `/inscription`, prénom, un email neuf (en local : n'importe lequel ; sur staging : le tien),
      mot de passe, cases cochées → « Créer mon compte ». **Attendu** : écran « Vérifiez votre e-mail ».
- [ ] Le code arrive (Mailpit en local, ta boîte sur staging), avec le texte Wenzee. Saisis-le.
      **Attendu** : connecté, arrivée sur `/espace/demandes` (vide).
- [ ] Un code faux. **Attendu** : « Code incorrect… », on peut réessayer.
- [ ] « Renvoyer le code ». **Attendu** : un nouvel email arrive.
- [ ] S'inscrire une 2e fois avec le même email. **Attendu** : « Un compte existe déjà avec cet email. »
- [ ] **Mot de passe oublié** : `/mot-de-passe-oublie`, ton email → code reçu → nouveau mot de passe.
      **Attendu** : connecté ; l'ancien mot de passe ne marche plus, le nouveau oui.
- [ ] Page protégée sans être connecté (`/espace/messages`). **Attendu** : renvoi vers `/connexion?retour=…`,
      puis retour sur la page après connexion.

## 2. Mon compte (S2, S10)

Connecté avec ton compte neuf (ou Aïssatou).

- [ ] `/espace/compte` : change prénom, nom, téléphone, ville → Enregistrer. Recharge. **Attendu** : les valeurs restent.
- [ ] Préférences de notification : décoche une case, enregistre, recharge. **Attendu** : la case reste décochée.
- [ ] **Photo de profil** : choisis une image (JPG ou PNG) → Enregistrer. **Attendu** : la photo s'affiche (menu du
      compte aussi). Sur Supabase : Storage → `avatars` → un dossier à ton id contient le fichier.
- [ ] Remplace la photo, puis retire-la. **Attendu** : l'ancienne disparaît de Storage.
- [ ] Sécurité : change le mot de passe (actuel faux → refusé ; actuel juste → accepté).

## 3. Catalogue et recherche (S3)

Sans être connecté.

- [ ] Accueil : les rangées de prestataires et les catégories s'affichent.
- [ ] `/recherche` : filtre par catégorie, ville, origine, budget. **Attendu** : la liste change, le nombre de résultats aussi.
- [ ] Recherche par mot **sans accent** (ex. « senegalais »). **Attendu** : trouve « Saveurs de Dakar » (sénégalais).
- [ ] Tri (note, prix) et page suivante. **Attendu** : l'ordre change, pas de doublon d'une page à l'autre.
- [ ] Une catégorie (`/categories/…`). **Attendu** : seulement ses prestataires.
- [ ] Un profil (`/prestataires/saveurs-de-dakar`) : photos, formules, avis, note. **Attendu** : tout est rempli.
- [ ] Un profil en brouillon n'apparaît **nulle part** (ex. `/prestataires/saveurs-du-benin` → page introuvable).

## 4. Espace prestataire (S4)

- [ ] **Devenir prestataire** avec ton compte neuf : `/devenir-prestataire` → onboarding (`/pro/onboarding`) :
      nom, catégories, ville, bio, formules, photos. **Attendu** : chaque étape s'enregistre (recharge = rien perdu).
- [ ] Ajoute des photos (fichiers de ton ordinateur). **Attendu** : visibles ; dans Storage → `provider-media` → un
      dossier à l'id du profil.
- [ ] Envoie le profil en validation. **Attendu** : statut « en attente de validation » ; il n'apparaît pas encore
      dans la recherche.
- [ ] `/pro/profil` (compte Saveurs de Dakar) : modifie la bio, une formule (prix), enregistre, recharge.
      **Attendu** : visible sur `/prestataires/saveurs-de-dakar`.
- [ ] Mettre le profil en pause, puis le réactiver. **Attendu** : disparaît de la recherche, puis revient.
- [ ] `/pro/agenda` : bloque une date, puis débloque-la. **Attendu** : la date bloquée ne peut plus être choisie
      dans une demande de devis.

## 5. Demandes de devis et messagerie (S5)

- [ ] Aïssatou : `/prestataires/chez-tantie-adjoua` → « Envoyer une demande » → formulaire complet.
      **Attendu** : arrivée dans la conversation, « Ta demande est envoyée ».
- [ ] Une date déjà réservée ou bloquée. **Attendu** : « Ce prestataire n'est pas disponible à cette date. »
- [ ] Le prestataire (compte de démo correspondant, ou Saveurs de Dakar pour une demande vers lui) voit la demande
      dans `/pro/demandes`, statut « À traiter ».
- [ ] **Messagerie en temps réel** : ouvre deux fenêtres (une en navigation privée), Aïssatou d'un côté, Saveurs de
      Dakar de l'autre, sur la même conversation. Envoie un message. **Attendu** : il apparaît **sans recharger**
      de l'autre côté (une à deux secondes).
- [ ] Écris un numéro (`06 12 34 56 78`) ou un email. **Attendu** : remplacé par « [coordonnées masquées] » des deux côtés.
- [ ] Badge de messages non lus : il augmente à la réception, disparaît à l'ouverture.
- [ ] Le prestataire refuse une demande (avec un motif). **Attendu** : la cliente voit « Refusée » et le motif.
- [ ] La cliente annule une demande en attente. **Attendu** : « Annulée » des deux côtés.
- [ ] **Actions sur plusieurs conversations** (après la PR 2 du mode sélection) : Aïssatou coche deux conversations →
      « Non lu ». **Attendu** : pastille et filtre « Non lus » pour elle, rien ne change pour le prestataire. « Archiver »
      → elles ne sont plus que dans « Archivées » ; le prestataire écrit → l'une revient dans « Toutes ». « Supprimer » →
      elles disparaissent pour elle seulement ; le prestataire écrit → elle revient avec le nouveau message seul.

## 6. Devis et réservations (S6)

- [ ] Saveurs de Dakar : `/pro/demandes` → une demande « À traiter » d'Aïssatou → « Envoyer un devis » : 2 lignes,
      acompte, date de validité. **Attendu** : le total se calcule, « Devis n° 1 » apparaît dans la conversation.
- [ ] Aïssatou : ouvre la demande → « Accepter le devis » → adresse → « Confirmer la réservation ».
      **Attendu** : « Réservation confirmée » ; elle apparaît dans `/espace/reservations`.
- [ ] Saveurs de Dakar : `/pro/agenda`. **Attendu** : la date est marquée « réservé ».
- [ ] Refuser un devis (autre demande). **Attendu** : le devis est refusé, la demande reste ouverte et le prestataire peut envoyer une nouvelle version.
- [ ] Annuler une réservation (côté cliente). **Attendu** : le pourcentage remboursé affiché suit la politique
      d'annulation ; la date se libère dans l'agenda.
- [ ] Tableau de bord `/pro` : les 3 chiffres et « prochaines dates » correspondent aux réservations.

## 7. Avis et signalements (S7)

- [ ] Aïssatou : `/espace/reservations` → une réservation **passée** → « Laisser un avis » (note + texte).
      **Attendu** : l'avis s'affiche sur le profil du prestataire et la note moyenne change.
- [ ] Laisser un 2e avis sur la même réservation. **Attendu** : refusé.
- [ ] Le prestataire répond à l'avis dans `/pro/avis`. **Attendu** : la réponse s'affiche sous l'avis, sur le profil.
- [ ] Signaler un avis, un message ou un profil. **Attendu** : message de confirmation ; il apparaît dans
      `/admin/signalements`.

## 8. Planificateur d'événements (S8)

- [ ] Aïssatou : `/evenements` : ses deux événements de démo (mariage, anniversaire).
- [ ] Crée un événement, modifie-le, ajoute des prestataires (`/evenements/:id/ajouter`).
- [ ] « Demander des devis » à plusieurs prestataires d'un coup. **Attendu** : une demande par prestataire dans
      `/espace/demandes`, et leurs statuts suivent dans l'événement.
- [ ] Marquer un prestataire « retenu ». **Attendu** : le statut de l'événement change.
- [ ] Supprimer l'événement, puis « Annuler » dans le message qui s'affiche. **Attendu** : disparaît, revient.
- [ ] Invités (quand l'onglet sera là, PR 2) : ajouter, modifier, supprimer un invité du mariage. **Attendu** : un
      e-mail ou un téléphone déjà utilisé est refusé ; un autre compte ne voit pas ces invités.

## 9. Administration (S9)

Compte **Admin**.

- [ ] `/admin` : chiffres de la vue d'ensemble et activité récente (inscriptions, profils, signalements).
- [ ] `/admin/prestataires` : le profil envoyé en validation à l'étape 4 → **Valider**. **Attendu** : il apparaît
      dans la recherche publique. Essaie aussi **Refuser** (avec motif) sur un autre.
- [ ] Suspendre un prestataire publié, puis le réactiver. **Attendu** : disparaît de la recherche, puis revient.
- [ ] `/admin/signalements` : masquer le contenu signalé à l'étape 7, ou classer le signalement.
      **Attendu** : un message masqué affiche « Message masqué par la modération. » dans la conversation.
- [ ] `/admin/utilisateurs` : recherche « aissatou » (sans accent). Suspendre un compte de test, puis essayer de se
      connecter avec. **Attendu** : « Ce compte est suspendu. » Réactive-le ensuite.

## 10. Favoris (S10b)

- [ ] **Sans être connecté** : clique le cœur de 2 prestataires. **Attendu** : visibles dans `/favoris`.
- [ ] Connecte-toi avec ton compte. **Attendu** : les 2 favoris sont toujours là (envoyés sur le compte).
- [ ] Ajoute un 3e favori, déconnecte-toi. **Attendu** : `/favoris` est vide.
- [ ] Reconnecte-toi **dans un autre navigateur** (ou navigation privée). **Attendu** : les 3 favoris y sont.
- [ ] `/espace/compte` → Préférences → « Vider mes favoris ». **Attendu** : vide, ici et dans l'autre navigateur
      (après rechargement).

## 11. Supprimer son compte (S10, RGPD)

À faire avec un compte **de test** (pas un compte de démo).

- [ ] Avec une réservation à venir : `/espace/compte` → Supprimer mon compte. **Attendu** : refusé (« Tu as encore
      des réservations à venir… »).
- [ ] Sans réservation à venir : suppression confirmée. **Attendu** : déconnecté ; se reconnecter avec cet email est
      impossible ; côté prestataire, ses demandes sont « annulées » et son nom est « Compte supprimé ».
- [ ] Supabase → Storage : son dossier `avatars` est vide ; Table `favorites` : plus rien pour lui.
- [ ] Le compte Admin ne peut pas se supprimer. **Attendu** : message d'erreur.

## 12. Tâches de nuit (S11a, staging seulement)

- [ ] Supabase → Integrations → **Cron** (ou SQL Editor : `select * from cron.job;`) : 3 tâches `wenzee-…` actives.
- [ ] Le lendemain : `select * from cron.job_run_details order by start_time desc limit 5;`
      **Attendu** : statut `succeeded`.

## 13. L'app mobile (S11b)

- [ ] Sans réglage (`pnpm --filter @afro/mobile start`, Expo Go) : l'app marche comme avant, sur les données de démo.
- [ ] Crée `apps/mobile/.env.local` (modèle `.env.example`) avec `EXPO_PUBLIC_USE_MOCKS=false`, l'URL et la clé
      **publique** de staging, puis `pnpm --filter @afro/mobile start -- --clear`.
      (Supabase local depuis le téléphone : mettre l'adresse IP de ton Mac sur le Wi-Fi, pas 127.0.0.1.)
- [ ] Comptes de démo → Aïssatou. **Attendu** : ses demandes et messages (les mêmes que sur le site staging).
- [ ] Ferme complètement l'app et rouvre-la. **Attendu** : toujours connectée.
- [ ] Envoie un message depuis le téléphone, regarde le site staging (même compte). **Attendu** : le message y est.
- [ ] Mon compte → photo de profil depuis la galerie. **Attendu** : visible sur le téléphone **et** sur le site.
- [ ] Mode prestataire (Saveurs de Dakar) : ajouter une photo à la galerie depuis le téléphone.
- [ ] Favoris : un cœur ajouté sur le téléphone apparaît sur le site (même compte), et inversement.
- [ ] Mon compte : « Réinitialiser les données de démo » **n'apparaît pas** en mode Supabase.

---

## 14. Connexion avec Google (S12)

Sans réglage (données de démo ou Supabase local), Google est **simulé** : le bouton connecte directement le compte
de démo « Awa Google ». Pour le vrai Google, fais d'abord le guide « Connexion avec Google » de
[`commandes.md`](commandes.md) (staging).

- [ ] Démo : `/connexion?retour=/favoris` → « Continuer avec Google ». **Attendu** : connecté (Awa), arrivée sur `/favoris`.
- [ ] Staging : « Continuer avec Google » → la page Google s'ouvre → choisis ton compte. **Attendu** : retour sur le
      site, connecté ; ton prénom, ton nom et ta photo Google dans le menu du compte.
- [ ] Déconnecte-toi puis reconnecte-toi avec Google. **Attendu** : le même compte (pas un doublon dans `/admin/utilisateurs`).
- [ ] Annule sur la page Google. **Attendu** : « La connexion avec Google a été annulée ou a échoué », lien pour revenir.
- [ ] Mon compte → Sécurité : **Attendu** : « Vous vous connectez avec Google » (pas de mot de passe à changer).
- [ ] App (staging, `.env.local`) : « Continuer avec Google » → navigateur intégré → compte → retour dans l'app, connecté.

## Ce qui n'est pas à tester maintenant

- Connexion **Apple** : bouton encore « bientôt disponible » (lot M16).
- Le site de **production** (`main`) reste sur les données fictives jusqu'à la bêta : c'est normal.
- Paiement, emails transactionnels (confirmation de réservation…) : lot 11, après le back-end.
