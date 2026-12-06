import {
  CalendarDays,
  Heart,
  MessageCircle,
  Search,
  UserRound,
  type LucideIcon,
} from 'lucide-react';

export interface MobileTab {
  to: string;
  /** Les mêmes mots que l'app (`tabs.*` de `@afro/common/i18n`, vérifié par le test). */
  label: string;
  icon: LucideIcon;
  /** Les adresses où l'onglet est actif (en plus de `to`). */
  match: RegExp;
}

/**
 * Les 5 onglets de l'app mobile, dans le même ordre, vers les pages qui existent déjà sur le site.
 * La recherche de l'app (« / ») correspond à l'accueil du site, avec la recherche et ses résultats.
 */
export const MOBILE_TABS: MobileTab[] = [
  { to: '/', label: 'Recherche', icon: Search, match: /^\/(recherche|categories(\/|$)|$)/ },
  { to: '/favoris', label: 'Favoris', icon: Heart, match: /^\/favoris(\/|$)/ },
  { to: '/evenements', label: 'Événements', icon: CalendarDays, match: /^\/evenements$/ },
  { to: '/espace/messages', label: 'Messages', icon: MessageCircle, match: /^\/espace\/messages$/ },
  { to: '/espace/compte', label: 'Profil', icon: UserRound, match: /^\/espace\/compte(\/|$)/ },
];
