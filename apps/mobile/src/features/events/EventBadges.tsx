import type { EventPeriod, EventProviderStatus } from '@afro/common';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui';
import { useThemeColors } from '@/theme/useTheme';
import { EVENT_PROVIDER_STATUS_DISPLAY } from './eventDisplay';

const PERIOD_BADGE = { upcoming: 'warning', ongoing: 'success', past: 'muted' } as const;

/** « À venir », « En cours » (le jour même), « Passé » : `eventPeriod` de @afro/common. */
export function EventPeriodBadge({ period }: { period: EventPeriod }) {
  const { t } = useTranslation();
  return <Badge variant={PERIOD_BADGE[period]}>{t(`events.periods.${period}`)}</Badge>;
}

/** Le statut d'un prestataire dans l'événement : icône + texte, jamais la couleur seule. */
export function EventProviderStatusBadge({ status }: { status: EventProviderStatus }) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const { badge, icon: Icon } = EVENT_PROVIDER_STATUS_DISPLAY[status];
  const color = {
    muted: colors['muted-foreground'],
    warning: colors.warning,
    sun: colors['accent-foreground'],
    success: colors.success,
  }[badge];
  return (
    <Badge variant={badge} icon={<Icon size={12} color={color} strokeWidth={2.4} />}>
      {t(`events.providerStatus.${status}`)}
    </Badge>
  );
}
