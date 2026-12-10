import { CLIENT_TABS, tabLabelKey, type ClientTab, type ClientTabLabelKey } from '@afro/common';
import {
  CalendarDays,
  Heart,
  MessageCircle,
  Search,
  UserRound,
  type LucideIcon,
} from 'lucide-react';

export interface MobileTab {
  route: ClientTab['route'];
  to: string;
  /** La clé du libellé (`tabs.*`) ; le libellé affiché vient de `mobileTabLabel` (il dépend de la connexion). */
  labelKey: ClientTab['labelKey'];
  icon: LucideIcon;
  /** Les adresses où l'onglet est actif (en plus de `to`). */
  match: RegExp;
}

/** Les icônes de l'app (`CLIENT_TAB_ICONS` de `GlassTabBar`), en version `lucide-react`. */
const ICONS: Record<ClientTab['route'], LucideIcon> = {
  index: Search,
  favoris: Heart,
  evenements: CalendarDays,
  messages: MessageCircle,
  compte: UserRound,
};

/**
 * Les libellés français (`fr.tabs`). Écrits ici pour ne pas embarquer toutes les traductions de l'app
 * dans le site ; un test vérifie qu'ils sont identiques.
 */
export const TAB_LABELS: Record<ClientTabLabelKey, string> = {
  search: 'Recherche',
  favorites: 'Favoris',
  events: 'Événements',
  messages: 'Messages',
  profile: 'Profil',
  signIn: 'Connexion',
};

/** La connexion, puis retour sur « Mon compte » : où mène le dernier onglet quand personne n'est connecté. */
const SIGN_IN_FROM_PROFILE = `/connexion?retour=${encodeURIComponent('/espace/compte')}`;

/**
 * Le libellé d'un onglet : le choix « Profil » / « Connexion » est fait une seule fois, dans `tabLabelKey`
 * (@afro/common), partagé avec l'app.
 */
export function mobileTabLabel(tab: Pick<MobileTab, 'labelKey'>, isSignedIn: boolean): string {
  return TAB_LABELS[tabLabelKey(tab, isSignedIn)];
}

/** L'adresse d'un onglet : déconnecté, « Connexion » ouvre la page de connexion. */
export function mobileTabHref(tab: MobileTab, isSignedIn: boolean): string {
  return tab.route === 'compte' && !isSignedIn ? SIGN_IN_FROM_PROFILE : tab.to;
}

/** Les pages du site où chaque onglet est actif (la recherche de l'app = l'accueil, les résultats, les catégories). */
const MATCH: Record<ClientTab['route'], RegExp> = {
  index: /^\/(recherche|categories(\/|$)|$)/,
  favoris: /^\/favoris(\/|$)/,
  evenements: /^\/evenements$/,
  messages: /^\/espace\/messages$/,
  compte: /^\/espace\/compte(\/|$)/,
};

/** Les 5 onglets de l'app mobile : ordre et adresses lus dans `CLIENT_TABS` (@afro/common), partagé avec l'app. */
export const MOBILE_TABS: MobileTab[] = CLIENT_TABS.map((tab) => ({
  route: tab.route,
  to: tab.webPath,
  labelKey: tab.labelKey,
  icon: ICONS[tab.route],
  match: MATCH[tab.route],
}));

/**
 * Les pages qui, dans l'app, s'ouvrent PAR-DESSUS les onglets (sans barre) : fiche prestataire et demande de
 * devis, une conversation, les pages d'un événement (création, détail, devis), la déconnexion.
 * Ici aussi, pas de barre d'onglets : elle cacherait leurs propres boutons du bas.
 */
const WITHOUT_TAB_BAR = /^\/(prestataires\/|espace\/messages\/|evenements\/|deconnexion)/;

/** Vrai si la barre d'onglets du bas s'affiche sur cette page (téléphone). */
export function hasTabBar(pathname: string) {
  return !WITHOUT_TAB_BAR.test(pathname);
}
