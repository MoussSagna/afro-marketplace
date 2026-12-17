/**
 * La barre d'onglets en verre du bas (app mobile et site sur téléphone) : les valeurs communes aux deux apps,
 * pour qu'elles ne puissent plus diverger. L'app mobile (`GlassTabBar`, `useCollapseOnScroll`) est la référence ;
 * le site (`MobileTabBar`, `useTabBarCollapse`) la reproduit. Les icônes restent dans chaque app (paquets Lucide
 * différents : `lucide-react-native` et `lucide-react`), indexées par `CLIENT_TABS[].route`.
 */

/** Un onglet du mode client. */
export interface ClientTab {
  /** Le nom de l'écran Expo Router (fichier de `app/(tabs)/`) : sert aussi de clé pour les icônes. */
  route: 'index' | 'favoris' | 'evenements' | 'messages' | 'compte';
  /** La clé du libellé dans les traductions (`tabs.<labelKey>`). */
  labelKey: 'search' | 'favorites' | 'events' | 'messages' | 'profile';
  /** L'adresse de la page correspondante sur le site. */
  webPath: string;
}

/** Les 5 onglets du mode client, dans l'ordre : Recherche, Favoris, Événements, Messages, Profil. */
export const CLIENT_TABS: readonly ClientTab[] = [
  { route: 'index', labelKey: 'search', webPath: '/' },
  { route: 'favoris', labelKey: 'favorites', webPath: '/favoris' },
  { route: 'evenements', labelKey: 'events', webPath: '/evenements' },
  { route: 'messages', labelKey: 'messages', webPath: '/espace/messages' },
  { route: 'compte', labelKey: 'profile', webPath: '/espace/compte' },
];

/** Un onglet du mode prestataire (app : fichiers de `app/pro/(tabs)/` ; site : l'espace `/pro`). */
export interface ProTab {
  /** Le nom de l'écran Expo Router (fichier de `app/pro/(tabs)/`) : sert aussi de clé pour les icônes. */
  route: 'index' | 'demandes' | 'messages' | 'agenda' | 'profil';
  /** La clé du libellé dans les traductions (`tabs.<labelKey>`). */
  labelKey: 'dashboard' | 'requests' | 'messages' | 'agenda' | 'profile';
  /**
   * L'adresse de la page correspondante sur le site. « Profil » mène à « Mon compte » (`/pro/compte`), qui
   * donne aussi accès à la fiche prestataire et aux avis (le site n'a pas de bascule de mode, voir
   * `questions-ouvertes.md`, n° 91).
   */
  webPath: string;
}

/** Les 5 onglets du mode prestataire, dans l'ordre de l'app : Tableau, Demandes, Messages, Agenda, Profil. */
export const PRO_TABS: readonly ProTab[] = [
  { route: 'index', labelKey: 'dashboard', webPath: '/pro' },
  { route: 'demandes', labelKey: 'requests', webPath: '/pro/demandes' },
  { route: 'messages', labelKey: 'messages', webPath: '/pro/messages' },
  { route: 'agenda', labelKey: 'agenda', webPath: '/pro/agenda' },
  { route: 'profil', labelKey: 'profile', webPath: '/pro/compte' },
];

/** La clé du libellé d'un onglet pro. */
export type ProTabLabelKey = ProTab['labelKey'];

/** La clé du libellé d'un onglet (`tabs.<clé>`), qui peut dépendre de la connexion. */
export type ClientTabLabelKey = ClientTab['labelKey'] | 'signIn';

/**
 * Le libellé à afficher pour un onglet, au même endroit pour le site et l'app : déconnecté, le dernier onglet
 * (« Profil ») s'appelle « Connexion » (`tabs.signIn`), car le toucher ouvre la connexion. Les autres onglets
 * gardent leur nom.
 */
export function tabLabelKey(
  tab: Pick<ClientTab, 'labelKey'>,
  isSignedIn: boolean,
): ClientTabLabelKey {
  return tab.labelKey === 'profile' && !isSignedIn ? 'signIn' : tab.labelKey;
}

/** Les dimensions, en pixels (points sur le téléphone). */
export const TAB_BAR_SIZE = {
  /** Hauteur de la barre dépliée. */
  barHeight: 66,
  /** Diamètre du rond (barre rétractée). */
  ballSize: 60,
  /** Écart avec les bords gauche et droit de l'écran. */
  sideMargin: 16,
  /** Écart avec le bas de l'écran, au-dessus de la zone de sécurité. */
  bottomGap: 10,
  /** Un onglet : zone touchable. */
  tabWidth: 56,
  tabHeight: 48,
  /** Marge intérieure gauche et droite de la rangée d'onglets. */
  rowPadding: 6,
  /** Icônes : dans un onglet, dans le rond. */
  iconSize: 24,
  ballIconSize: 26,
  /** Traits des icônes : actif, inactif. */
  activeStroke: 2.4,
  inactiveStroke: 2,
  /** Libellé sous l'icône (un peu plus large que l'onglet, pour « Événements »). */
  labelWidth: 64,
  labelSize: 10,
  labelLineHeight: 12,
  labelGap: 2,
} as const;

/** Place à laisser en bas des écrans pour que la barre ne cache pas la fin du contenu. */
export const TAB_BAR_SPACE = TAB_BAR_SIZE.barHeight + 40;

/** Le défilement qui rétracte (vers le bas) ou redéplie (vers le haut) la barre. */
export const TAB_BAR_SCROLL = {
  /** On ignore les tout petits mouvements (le doigt qui tremble). */
  minDelta: 8,
  /** En haut de l'écran, la barre reste toujours dépliée. */
  topZone: 40,
} as const;

/**
 * La décision, à partir de la position précédente et de la nouvelle : « collapse », « expand » ou rien (`null`).
 * La position de départ n'avance que quand une décision est prise : les petits mouvements s'additionnent.
 */
export function scrollDecision(previousY: number, y: number): 'collapse' | 'expand' | null {
  if (y <= TAB_BAR_SCROLL.topZone) return 'expand';
  const delta = y - previousY;
  if (delta > TAB_BAR_SCROLL.minDelta) return 'collapse';
  if (delta < -TAB_BAR_SCROLL.minDelta) return 'expand';
  return null;
}

/**
 * L'animation dépliée (0) ↔ rond (1). Les fondus sont des plages de cette même progression :
 * les libellés s'effacent d'abord, puis les icônes, et le rond apparaît à la fin.
 */
export const TAB_BAR_ANIMATION = {
  durationMs: 450,
  /** `cubic-bezier(0.65, 0, 0.35, 1)` : lent, rapide, lent. */
  easing: [0.65, 0, 0.35, 1] as const,
  labelsFade: [0, 0.25] as const,
  tabsFade: [0, 0.4] as const,
  ballFade: [0.6, 1] as const,
};

/** Un verre : teinte du flou, couleurs des onglets, voile, bord, ombre, bord des pastilles, halo, voile de repli. */
export interface TabBarGlass {
  tint: 'light' | 'dark';
  active: string;
  inactive: string;
  /** Le voile posé sur le flou : assez opaque pour couvrir un texte noir ou une photo sombre (voir plus bas). */
  veil: string;
  edge: string;
  shadow: string;
  badgeEdge: string;
  /** Le halo autour des icônes et des libellés, de la couleur du verre : ils se détachent d'un fond chargé. */
  halo: string;
  /** Le voile sans flou (navigateur sans `backdrop-filter`) : presque opaque. */
  solidVeil: string;
}

/**
 * Les verres de la maquette : clair (section 6), fumé (thème sombre, section 7), brun du mode prestataire.
 *
 * Lisibilité (10/12/2026) : le flou n'efface pas un texte noir de 16 px. On calcule donc le contraste dans le
 * PIRE cas, le voile mélangé à un fond uni noir (verre clair) ou blanc (verres sombres), et on exige au moins
 * 4,5:1 pour les libellés (donc aussi 3:1 pour les icônes, de la même couleur). Résultats (test `tabBar.test.ts`) :
 * clair (voile 0,80 sur noir → #CCCCCC) actif 6,4:1, inactif 4,65:1 ; sombre (0,85 sur blanc → #473C36) actif
 * 5,85:1, inactif 4,6:1 ; pro (0,85 sur blanc → #594840) actif 4,75:1, inactif 4,6:1. Les gris inactifs gardent
 * leur teinte, juste plus foncés (clair) ou plus clairs (sombre, pro). Sur un fond clair uni, c'est encore mieux.
 */
export const TAB_BAR_GLASS: Record<'light' | 'dark' | 'pro', TabBarGlass> = {
  light: {
    tint: 'light',
    active: '#7A1F0E',
    inactive: '#615249', // gris chaud, plus effacé que l'onglet actif
    veil: 'rgba(255, 255, 255, 0.8)',
    edge: 'rgba(255, 255, 255, 0.6)',
    shadow: '0 10px 30px rgba(43, 26, 18, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.9)',
    badgeEdge: '#FFFFFF',
    halo: 'rgba(255, 255, 255, 0.9)',
    solidVeil: 'rgba(255, 255, 255, 0.95)',
  },
  dark: {
    tint: 'dark',
    active: '#F3B618',
    inactive: '#B8A89B',
    veil: 'rgba(38, 25, 18, 0.85)',
    edge: 'rgba(235, 217, 198, 0.14)',
    shadow: '0 10px 30px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.14)',
    badgeEdge: '#261912',
    halo: 'rgba(38, 25, 18, 0.9)',
    solidVeil: 'rgba(38, 25, 18, 0.95)',
  },
  pro: {
    tint: 'dark',
    active: '#F3B618',
    inactive: '#C9BBAF',
    veil: 'rgba(60, 40, 30, 0.85)',
    edge: 'rgba(235, 217, 198, 0.18)',
    shadow: '0 10px 30px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.22)',
    badgeEdge: '#2B1A12',
    halo: 'rgba(60, 40, 30, 0.9)',
    solidVeil: 'rgba(60, 40, 30, 0.95)',
  },
};

/** Le flou du verre sur le site (`backdrop-filter`), en pixels. L'app a son échelle à elle (ci-dessous). */
export const TAB_BAR_BLUR_PX = 28;

/** Intensité du flou derrière le verre (`expo-blur` : 0 à 100). */
export const TAB_BAR_BLUR_INTENSITY = 50;

/** La pastille des non-lus : fond soleil, texte encre, « 99+ » au-delà. */
export const TAB_BAR_BADGE = {
  background: '#F3B618',
  text: '#2B1A12',
  size: 18,
  border: 2,
  fontSize: 10,
  /** Position dans un onglet, puis dans le rond (depuis le haut et la droite). */
  inTab: { top: 4, right: 8 },
  inBall: { top: 6, right: 4 },
} as const;

/** Le texte de la pastille : le nombre, ou « 99+ ». */
export function badgeLabel(count: number): string {
  return count > 99 ? '99+' : String(count);
}
