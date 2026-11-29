# App mobile : refonte de « Mon compte » (onglet Profil)

Demande de Mouss (28/11/2026), d'après une maquette (page + panneaux Apparence et Langue). Périmètre : `apps/mobile`,
plus des textes dans `@afro/common` (i18n). **Aucune fonction du compte ne change** : mêmes routes, mêmes stores
(thème, langue, session), même réinitialisation de la démo. Branche `feat/mobile-account-refonte` (depuis `dev`),
PR vers `dev`.

Ajout demandé en cours de route : l'onglet **Événements** de la barre du bas prend une icône **calendrier** classique
(`CalendarDays` de Lucide) au lieu du symbole Wenzee.

## 1. La page

- **Titre** « Mon compte » (l'onglet garde son libellé « Profil »).
- **Profil** : avatar (ou initiales), nom, email, chevron. Toute la ligne ouvre « Mes informations » (même route que
  la ligne du menu).
- **Encart brun** inchangé : « Tu es prestataire ? » + « Devenir pro » (site), ou « Passer en mode pro » pour un pro.
- **Bloc principal** : Mes demandes, Mes informations, Notifications, Apparence (valeur), Langue (valeur), Aide et FAQ.
  Une icône Lucide par ligne, traits fins, chevron.
- **Bloc secondaire** : CGU · Confidentialité · Mentions légales, Réinitialiser les données de démo, Se déconnecter
  (rouge, sans chevron). La confirmation de réinitialisation reste sur place.

## 2. Les panneaux (@gorhom/bottom-sheet)

Tous passent par `AppBottomSheet` (`BottomSheetModal`, fond assombri qu'on touche pour fermer, glissement vers le bas,
retour Android, Safe Areas, hauteur ajustée au contenu). Nouvelle variante `settings` : titre et phrase à gauche,
croix à droite, sans traits (les panneaux existants ne changent pas). `PreferenceSheet` est le panneau réutilisable
des réglages : une ligne par option (icône, libellé, aide, rond à cocher), l'option choisie sur fond ocre clair.

- **Apparence** : Clair, Sombre, Système (« Suit le réglage de ton téléphone »). Comme avant la refonte, le thème
  **s'applique dès qu'on touche une option** (on voit le résultat derrière le panneau) ; le bouton dit donc
  « Terminé » et ferme. Store : `themeStore` (AsyncStorage), inchangé.
- **Langue** : seulement les langues que l'app affiche vraiment, Français et « Anglais (English) », plus Système.
  Pas d'espagnol ni de portugais (absents de l'app). On choisit, puis **« Appliquer »** change la langue et ferme ;
  fermer sans appliquer ne change rien, et le panneau repart toujours du réglage actuel. Changer en direct
  réécrirait le panneau sous le doigt. Store : `languageStore` (i18next, AsyncStorage), inchangé.
- **Informations légales** : les trois pages du site, dans le même style de panneau (avant : ancien panneau `Modal`).

L'ancien `ChoiceSheet` (sur le panneau `Modal`) n'est plus utilisé : supprimé. Le libellé « Automatique » devient
« Système », comme sur la maquette.

## 3. Validation visuelle (simulateurs iOS 27, Expo Go 58)

Captures prises avec un paramètre **temporaire** (connexion de démo, thème et panneau ouvert par l'adresse), retiré
ensuite. Le rond bleu en haut à droite est le bouton des outils d'Expo Go, absent de l'app.

| Cycle | Format                          | Constat                                                                                                                                         | Correction                                                               |
| ----- | ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| 1     | iPhone 17 (390 × 844)           | Titre « Compte » au lieu de « Mon compte ». Lignes trop hautes (≈ 56 pt contre ≈ 47). « CGU · Confidentialité · Mentions légales » sur 2 lignes | Titre dédié ; lignes 50 pt, libellés 16 px, réduction auto sur une ligne |
| 2     | 390 × 844                       | Page, Apparence et Langue conformes (en-tête à gauche, croix à droite, ligne choisie ocre, rond coché)                                          | —                                                                        |
| 3     | 390 × 844 sombre, Pro Max (440) | Sombre conforme ; grand format : toute la page au-dessus de la barre. **Titre du panneau légal sur 2 lignes**                                   | Titre court « Informations légales » (la ligne garde le libellé complet) |

## 4. Écarts assumés et points ouverts

Validés par Mouss (29/11/2026) : couleur du bouton du bas, tutoiement, thème appliqué en direct + « Terminé ».
Points ouverts : `agents/questions-ouvertes.md` n° 39 et 40.

- **Bouton du bas** : couleur CTA du design system (jaune ocre, texte foncé, bon contraste), pas l'orange foncé à
  texte blanc de la maquette.
- **Tutoiement** (« Choisis le thème… ») au lieu de « Choisissez », comme toute l'app.
- **Thème appliqué en direct** + « Terminé » (comportement existant gardé), la langue avec « Appliquer ».
- **Android 360 × 800** : pas d'émulateur sur ce Mac, à vérifier sur un téléphone (gestes, retour, drapeaux emoji).
  **430 × 932 exact** : vérifié sur le Pro Max, plus grand. Glissement au doigt non capturable sur simulateur.

## 5. Tests

- `account.test.tsx` : Apparence (panneau ouvert, thème appliqué au choix, valeur de la ligne, « Terminé » ferme) ;
  Langue (seulement FR / EN / Système, fermer sans appliquer ne change rien, le panneau repart du réglage actuel,
  « Appliquer » passe l'app en anglais et ferme) ; informations légales (panneau, lien ouvert, panneau fermé) ;
  la ligne du profil ouvre « Mes informations ». Les autres tests du compte passent sans changement.
- `tabLabels.test.tsx` : l'onglet Événements affiche l'icône calendrier (symbole Wenzee retiré avec son test).
- 418 tests mobiles et 421 tests `@afro/common` au vert ; TypeScript, ESLint, Prettier OK.

Captures : `docs/screenshots/mobile-account/` le temps de la relecture, **supprimées avant la PR** (règle de Mouss).
