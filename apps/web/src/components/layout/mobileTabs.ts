import {
  CLIENT_TAB_LABELS,
  CLIENT_TABS,
  PRO_TAB_LABELS,
  PRO_TABS,
  tabLabelKey,
  type ClientTab,
  type ClientTabLabelKey,
  type ProTab,
} from '@afro/common';
import {
  CalendarDays,
  Heart,
  Inbox,
  LayoutDashboard,
  MessageCircle,
  Search,
  UserRound,
  type LucideIcon,
} from 'lucide-react';

/** Le côté de la barre : client (et visiteur) ou prestataire (espace `/pro`). */
export type TabBarSide = 'client' | 'provider';

export interface MobileTab {
  route: ClientTab['route'] | ProTab['route'];
  to: string;
  /** La clé du libellé (`tabs.*`) ; le libellé affiché vient de `mobileTabLabel` (il dépend de la connexion). */
  labelKey: ClientTab['labelKey'] | ProTab['labelKey'];
  icon: LucideIcon;
  /** Les adresses où l'onglet est actif (en plus de `to`). */
  match: RegExp;
  /** La pastille : non-lus des messages, ou demandes à traiter (côté pro). */
  badge?: 'unread' | 'pending';
}

/** Les icônes de l'app (`CLIENT_TAB_ICONS` de `GlassTabBar`), en version `lucide-react`. */
const ICONS: Record<ClientTab['route'], LucideIcon> = {
  index: Search,
  favoris: Heart,
  evenements: CalendarDays,
  messages: MessageCircle,
  compte: UserRound,
};

/** Les libellés : les mêmes mots que l'app (`fr.tabs`), écrits une seule fois dans `@afro/common`. */
export const TAB_LABELS: Record<ClientTabLabelKey, string> = CLIENT_TAB_LABELS;

/** Tous les libellés, client et pro (mode pro de l'app : « Tableau », « Demandes », « Agenda »). */
const ALL_LABELS: Record<string, string> = { ...PRO_TAB_LABELS, ...CLIENT_TAB_LABELS };

/** La connexion, puis retour sur « Mon compte » : où mène le dernier onglet quand personne n'est connecté. */
const SIGN_IN_FROM_PROFILE = `/connexion?retour=${encodeURIComponent('/espace/compte')}`;

/**
 * Le libellé d'un onglet : le choix « Profil » / « Connexion » est fait une seule fois, dans `tabLabelKey`
 * (@afro/common), partagé avec l'app.
 */
export function mobileTabLabel(tab: Pick<MobileTab, 'labelKey'>, isSignedIn: boolean): string {
  // Les deux côtés ont « Messages » et « Profil » avec les mêmes mots : une seule table suffit.
  return ALL_LABELS[tabLabelKey(tab as Pick<ClientTab, 'labelKey'>, isSignedIn)] ?? '';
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
  // « Mes demandes », « Mes réservations », « Mes avis » et « Laisser un avis » s'ouvrent depuis le Profil (19/12/2026).
  compte: /^\/espace\/(compte|demandes|reservations|avis)(\/|$)/,
};

/** Les 5 onglets de l'app mobile : ordre et adresses lus dans `CLIENT_TABS` (@afro/common), partagé avec l'app. */
export const MOBILE_TABS: MobileTab[] = CLIENT_TABS.map((tab) => ({
  route: tab.route,
  to: tab.webPath,
  labelKey: tab.labelKey,
  icon: ICONS[tab.route],
  match: MATCH[tab.route],
  badge: tab.route === 'messages' ? 'unread' : undefined,
}));

/** Les icônes du mode pro de l'app (`PRO_TAB_ICONS` de `ProTabsLayout`), en version `lucide-react`. */
const PRO_ICONS: Record<ProTab['route'], LucideIcon> = {
  index: LayoutDashboard,
  demandes: Inbox,
  messages: MessageCircle,
  agenda: CalendarDays,
  // L'app montre sa fiche (Store) ; sur le site, l'onglet mène à « Mon compte » : la même icône que le client.
  profil: UserRound,
};

/** Les pages de l'espace pro où chaque onglet est actif. « Profil » couvre aussi la fiche, les avis et les réservations. */
const PRO_MATCH: Record<ProTab['route'], RegExp> = {
  // « Opportunités » s'ouvre depuis le tableau de bord.
  index: /^\/pro(\/opportunites)?\/?$/,
  demandes: /^\/pro\/demandes(\/|$)/,
  messages: /^\/pro\/messages$/,
  agenda: /^\/pro\/agenda(\/|$)/,
  profil: /^\/pro\/(compte|profil|avis|reservations)(\/|$)/,
};

/** Les 5 onglets du mode pro de l'app : ordre et adresses lus dans `PRO_TABS` (@afro/common). */
export const MOBILE_PRO_TABS: MobileTab[] = PRO_TABS.map((tab) => ({
  route: tab.route,
  to: tab.webPath,
  labelKey: tab.labelKey,
  icon: PRO_ICONS[tab.route],
  match: PRO_MATCH[tab.route],
  badge: tab.route === 'messages' ? 'unread' : tab.route === 'demandes' ? 'pending' : undefined,
}));

/** Les onglets d'un côté. */
export function mobileTabsFor(side: TabBarSide): MobileTab[] {
  return side === 'provider' ? MOBILE_PRO_TABS : MOBILE_TABS;
}

/**
 * Les pages qui, dans l'app, s'ouvrent PAR-DESSUS les onglets (sans barre) : fiche prestataire et demande de
 * devis, une conversation, les pages d'un événement (création, détail, devis), la déconnexion.
 * Ici aussi, pas de barre d'onglets : elle cacherait leurs propres boutons du bas.
 */
const WITHOUT_TAB_BAR = /^\/(prestataires\/|espace\/messages\/|evenements\/|deconnexion)/;

/**
 * Espace pro : pas de barre sur une conversation (sa zone de saisie en bas), le détail d'une demande et son
 * formulaire de devis (leurs boutons du bas, sprint T3), le détail d'une opportunité (« Me proposer ») et la création du profil (ses étapes), comme les écrans
 * de l'app qui s'ouvrent par-dessus les onglets.
 */
const PRO_WITHOUT_TAB_BAR = /^\/pro\/(messages\/|demandes\/[^/]+|opportunites\/[^/]+|onboarding)/;

/** Vrai si la barre d'onglets du bas s'affiche sur cette page (téléphone). */
export function hasTabBar(pathname: string, side: TabBarSide = 'client') {
  return side === 'provider'
    ? !PRO_WITHOUT_TAB_BAR.test(pathname)
    : !WITHOUT_TAB_BAR.test(pathname);
}
