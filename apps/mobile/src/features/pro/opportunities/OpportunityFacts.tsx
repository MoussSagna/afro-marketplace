import type { Opportunity } from '@afro/common';
import {
  CalendarDays,
  MapPin,
  UserRound,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Text } from '@/components/ui';
import { useLanguage } from '@/i18n/useLanguage';
import { eventDay } from '@/lib/dates';
import { useThemeColors } from '@/theme/useTheme';
import { EVENT_TYPE_ICONS } from '../../events/eventDisplay';
import { useOpportunityLabels } from './useOpportunityLabels';

/** Ce que le prestataire sait de l'événement : type, date, lieu, invités ; en détail, le budget et le client. */
export function OpportunityFacts({
  opportunity,
  detailed = false,
}: {
  opportunity: Opportunity;
  detailed?: boolean;
}) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const { place, budget } = useOpportunityLabels()(opportunity);
  return (
    <View className="gap-2">
      <Fact icon={EVENT_TYPE_ICONS[opportunity.eventType]}>
        {t(`events.types.${opportunity.eventType}`)}
      </Fact>
      <Fact icon={CalendarDays}>{eventDay(opportunity.eventDate, locale)}</Fact>
      <Fact icon={MapPin}>{place}</Fact>
      <Fact icon={Users}>{t(`guestRanges.${opportunity.guestRange}`)}</Fact>
      {detailed ? (
        <>
          <Fact icon={Wallet}>{budget}</Fact>
          <Fact icon={UserRound}>{opportunity.clientName}</Fact>
        </>
      ) : null}
    </View>
  );
}

function Fact({ icon: Icon, children }: { icon: LucideIcon; children: string }) {
  const colors = useThemeColors();
  return (
    <View className="flex-row items-center gap-2.5">
      <Icon size={17} color={colors['muted-foreground']} />
      <Text size="sm" weight="semibold" className="flex-1">
        {children}
      </Text>
    </View>
  );
}
