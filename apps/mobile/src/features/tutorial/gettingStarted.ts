import type { GettingStartedStepId } from '@afro/common';
import type { Href } from 'expo-router';
import {
  CalendarDays,
  CalendarPlus,
  Eye,
  FileText,
  Heart,
  Store,
  UserRound,
  type LucideIcon,
} from 'lucide-react-native';
import { useSessionStore } from '@/stores/session';

/** La carte est partie : la session le retient sans attendre le serveur. */
export function hideGettingStarted() {
  const { user, setUser } = useSessionStore.getState();
  if (user) setUser({ ...user, gettingStartedPending: false });
}

/** Ce que l'app montre pour chaque étape (les règles sont dans `@afro/common`, rules/gettingStarted.ts). */
export const STEP_VIEWS = {
  account: { icon: UserRound, title: 'gettingStarted.account' },
  event: {
    icon: CalendarPlus,
    title: 'gettingStarted.event',
    text: 'gettingStarted.eventText',
    action: { label: 'gettingStarted.eventAction', href: '/evenements/nouveau' },
  },
  favorite: {
    icon: Heart,
    title: 'gettingStarted.favorite',
    text: 'gettingStarted.favoriteText',
    action: { label: 'gettingStarted.favoriteAction', href: '/' },
  },
  quote: {
    icon: FileText,
    title: 'gettingStarted.quote',
    text: 'gettingStarted.quoteText',
    action: { label: 'gettingStarted.quoteAction', href: '/favoris' },
  },
  pageStart: {
    icon: Store,
    title: 'gettingStarted.page',
    text: 'gettingStarted.pageText',
    action: { label: 'gettingStarted.pageStart', href: '/pro/inscription' },
  },
  pageContinue: {
    icon: Store,
    title: 'gettingStarted.page',
    text: 'gettingStarted.pageText',
    action: { label: 'gettingStarted.pageContinue', href: '/pro/inscription' },
  },
  pageFix: {
    icon: Store,
    title: 'gettingStarted.pageFix',
    text: 'gettingStarted.pageFixText',
    action: { label: 'gettingStarted.pageFixAction', href: '/pro/inscription' },
  },
  review: { icon: Eye, title: 'gettingStarted.review', text: 'gettingStarted.reviewText' },
  reviewing: { icon: Eye, title: 'gettingStarted.review', text: 'gettingStarted.reviewingText' },
  agenda: {
    icon: CalendarDays,
    title: 'gettingStarted.agenda',
    text: 'gettingStarted.agendaText',
    action: { label: 'gettingStarted.agendaAction', href: '/pro/agenda' },
  },
} as const satisfies Record<
  GettingStartedStepId,
  { icon: LucideIcon; title: string; text?: string; action?: { label: string; href: Href } }
>;
