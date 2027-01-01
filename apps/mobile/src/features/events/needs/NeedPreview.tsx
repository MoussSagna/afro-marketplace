import {
  eurosToCents,
  guestRangeOf,
  maskContactDetails,
  type Category,
  type NeedFormValues,
  type PlannedEvent,
} from '@afro/common';
import {
  CalendarDays,
  Lock,
  MapPin,
  Tag,
  UserRound,
  Wallet,
  type LucideIcon,
} from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Text } from '@/components/ui';
import { useCategoryName } from '@/i18n/useCategoryName';
import { useLanguage } from '@/i18n/useLanguage';
import { eventDay } from '@/lib/dates';
import { useSessionStore } from '@/stores/session';
import { useThemeColors } from '@/theme/useTheme';
import { useBudgetLabel } from '../../requests/useBudgetLabel';
import { EVENT_TYPE_ICONS } from '../eventDisplay';

/**
 * Le besoin tel qu'un prestataire le verra : fourchette d'invités, ville sans code postal, prénom et initiale,
 * coordonnées masquées comme le fera le serveur.
 */
export function NeedPreview({
  event,
  values,
  category,
}: {
  event: PlannedEvent;
  values: NeedFormValues;
  category?: Category;
}) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const colors = useThemeColors();
  const categoryName = useCategoryName();
  const budgetLabel = useBudgetLabel();
  const user = useSessionStore((s) => s.user);
  const title = maskContactDetails(values.title.trim()).text;
  const description = maskContactDetails(values.description.trim()).text;
  const budgetMin = eurosToCents(values.budgetMin);
  const budgetMax = eurosToCents(values.budgetMax);
  const showsBudget = values.showBudget && (budgetMin !== undefined || budgetMax !== undefined);

  return (
    <View className="gap-3.5">
      <Text weight="bold" className="text-[18px] leading-[24px]" tone={title ? 'default' : 'muted'}>
        {title || t('events.needs.preview.titleEmpty')}
      </Text>
      <View className="gap-2">
        {category ? <Fact icon={Tag}>{categoryName(category)}</Fact> : null}
        <Fact icon={EVENT_TYPE_ICONS[event.type]}>
          {`${t(`events.types.${event.type}`)}, ${t(`guestRanges.${guestRangeOf(event.guestCount)}`)}`}
        </Fact>
        <Fact icon={CalendarDays}>{eventDay(event.date, locale)}</Fact>
        <Fact icon={MapPin}>{event.city}</Fact>
        <Fact icon={Wallet}>
          {showsBudget ? budgetLabel({ budgetMin, budgetMax }) : t('events.needs.preview.noBudget')}
        </Fact>
        {user ? (
          <Fact icon={UserRound}>{`${user.firstName} ${user.lastName.charAt(0)}.`}</Fact>
        ) : null}
      </View>
      {description ? <Text>{description}</Text> : null}
      <View className="flex-row gap-2.5 rounded-xl bg-muted p-3.5">
        <Lock size={16} color={colors['muted-foreground']} />
        <Text size="sm" tone="muted" className="flex-1">
          {t('events.needs.preview.never')}
        </Text>
      </View>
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
