import type { EventGuest, EventGuestStatus } from '@afro/common';
import { CircleCheck, CircleX, Clock3, type LucideIcon } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import type { ColorName } from '@/theme/palette';

/** La réponse d'un invité : couleur + icône + texte (jamais la couleur seule), comme sur le site. */
export const GUEST_STATUS_DISPLAY: Record<
  EventGuestStatus,
  { icon: LucideIcon; badge: 'warning' | 'success' | 'muted'; color: ColorName; active: string }
> = {
  pending: {
    icon: Clock3,
    badge: 'warning',
    color: 'warning',
    active: 'border-warning bg-warning-muted',
  },
  confirmed: {
    icon: CircleCheck,
    badge: 'success',
    color: 'success',
    active: 'border-success bg-success-muted',
  },
  declined: {
    icon: CircleX,
    badge: 'muted',
    color: 'muted-foreground',
    active: 'border-muted-foreground bg-muted',
  },
};

/** « +1 · 2 enfants » : les accompagnants et les enfants d'un invité (vide s'il vient seul). */
export function useGuestParty() {
  const { t } = useTranslation();
  return ({ companions, children }: Pick<EventGuest, 'companions' | 'children'>) =>
    [
      companions > 0 ? `+${companions}` : '',
      children > 0 ? t('events.guestList.children', { count: children }) : '',
    ]
      .filter(Boolean)
      .join(' · ');
}
