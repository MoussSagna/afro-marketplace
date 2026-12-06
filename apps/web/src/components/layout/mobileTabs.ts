import { CLIENT_TABS, type ClientTab } from '@afro/common';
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
  /** Les mêmes mots que l'app (`tabs.*` de `@afro/common/i18n`, vérifié par le test). */
  label: string;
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
const LABELS: Record<ClientTab['labelKey'], string> = {
  search: 'Recherche',
  favorites: 'Favoris',
  events: 'Événements',
  messages: 'Messages',
  profile: 'Profil',
};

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
  label: LABELS[tab.labelKey],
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
