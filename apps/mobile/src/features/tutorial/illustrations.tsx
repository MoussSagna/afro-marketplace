import { formatPrice } from '@afro/common';
import {
  CalendarDays,
  Check,
  CircleCheck,
  Euro,
  FileText,
  Heart,
  ListChecks,
  Search,
  Users,
  Utensils,
  Wallet,
  type LucideIcon,
} from 'lucide-react-native';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, View, type ImageSourcePropType } from 'react-native';
import { Text } from '@/components/ui';
import { useLanguage } from '@/i18n/useLanguage';
import { cn } from '@/lib/cn';
import { weekdayInitials } from '@/lib/dates';
import { useThemeColors } from '@/theme/useTheme';
import decoration from '../../../assets/images/categories/deco-location.webp';
import show from '../../../assets/images/categories/musique-animation.webp';
import wedding from '../../../assets/images/evenements/mariage.webp';

/*
 * Les images du tutoriel : de petits morceaux de l'app, dessinés avec ses vrais composants (nets partout, dans les
 * deux thèmes). Purement décoratives : le parent les cache à VoiceOver. Noms et chiffres : exemples.
 */

function Panel({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <View
      className={cn('rounded-[18px] bg-card', className)}
      style={{ boxShadow: '0 10px 28px rgba(43, 26, 18, 0.12)' }}
    >
      {children}
    </View>
  );
}

function RoundIcon({ icon: Icon, success = false }: { icon: LucideIcon; success?: boolean }) {
  const colors = useThemeColors();
  return (
    <View
      className={cn(
        'h-9 w-9 items-center justify-center rounded-full',
        success ? 'bg-success-muted' : 'bg-muted',
      )}
    >
      <Icon size={18} color={success ? colors.success : colors.primary} />
    </View>
  );
}

/** Une pastille verte : « Reçu », « En ligne ». */
function SuccessPill({ children }: { children: string }) {
  const colors = useThemeColors();
  return (
    <View className="flex-row items-center gap-1 rounded-full bg-success-muted px-2.5 py-1">
      <Check size={14} color={colors.success} />
      <Text size="xs" weight="bold" tone="success">
        {children}
      </Text>
    </View>
  );
}

/** L'apparence d'un bouton, sans en être un. */
function FakeButton({ cta = false, children }: { cta?: boolean; children: string }) {
  return (
    <View className={cn('flex-1 items-center rounded-full py-2.5', cta ? 'bg-cta' : 'bg-muted')}>
      <Text size="sm" weight="bold" className={cta ? 'text-cta-foreground' : undefined}>
        {children}
      </Text>
    </View>
  );
}

/** Client 1 : la recherche et deux prestataires, dont un en favori. */
export function SearchIllustration() {
  const { t } = useTranslation();
  const colors = useThemeColors();
  return (
    <View className="gap-3.5">
      <Panel className="flex-row items-center gap-3 rounded-full py-2 pl-5 pr-2">
        <View className="flex-1">
          <Text size="sm" weight="bold">
            {t('tutorial.art.search')}
          </Text>
          <Text size="xs" tone="muted">
            {t('tutorial.art.where')}
          </Text>
        </View>
        <View className="h-[42px] w-[42px] items-center justify-center rounded-full bg-cta">
          <Search size={18} color={colors['cta-foreground']} />
        </View>
      </Panel>
      <View className="flex-row gap-3">
        <PhotoCard image={show} name="Compagnie Akwaba" category={t('tutorial.art.dance')} liked />
        <PhotoCard image={decoration} name="Wax Déco" category={t('tutorial.art.decoration')} />
      </View>
    </View>
  );
}

function PhotoCard({
  image,
  name,
  category,
  liked = false,
}: {
  image: ImageSourcePropType;
  name: string;
  category: string;
  liked?: boolean;
}) {
  const colors = useThemeColors();
  return (
    <Panel className="flex-1 overflow-hidden">
      <Image source={image} className="h-[118px] w-full" resizeMode="cover" />
      <View className="absolute right-2.5 top-2.5 h-9 w-9 items-center justify-center rounded-full bg-card">
        <Heart size={18} color={colors.primary} fill={liked ? colors.primary : 'transparent'} />
      </View>
      <View className="px-3 py-2.5">
        <Text size="sm" weight="bold" numberOfLines={1}>
          {name}
        </Text>
        <Text size="xs" tone="muted">
          {category}
        </Text>
      </View>
    </Panel>
  );
}

/** Client 2 : la demande envoyée, puis le devis reçu. */
export function QuoteIllustration() {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  return (
    <View className="gap-3.5">
      <Panel className="mr-10 flex-row items-center gap-3 px-4 py-3.5">
        <RoundIcon icon={Utensils} />
        <View className="flex-1">
          <Text size="sm" weight="bold">
            {t('tutorial.art.request')}
          </Text>
          <Text size="xs" tone="muted">
            {t('tutorial.art.requestText')}
          </Text>
        </View>
      </Panel>
      <Panel className="ml-6 gap-3 p-4">
        <View className="flex-row items-center gap-3">
          <RoundIcon icon={FileText} success />
          <Text size="sm" weight="bold" className="flex-1">
            {t('tutorial.art.quoteFrom')}
          </Text>
        </View>
        <View className="flex-row items-center justify-between">
          <Text weight="bold" className="text-[26px] leading-8">
            {formatPrice(580_000, locale)}
          </Text>
          <SuccessPill>{t('tutorial.art.received')}</SuccessPill>
        </View>
        <View className="flex-row gap-2">
          <FakeButton cta>{t('tutorial.art.accept')}</FakeButton>
          <FakeButton>{t('tutorial.art.discuss')}</FakeButton>
        </View>
      </Panel>
    </View>
  );
}

/** Client 3 : un événement, avec sa checklist, son budget et ses invités. */
export function EventIllustration() {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const gauges = [
    {
      icon: ListChecks,
      label: t('tutorial.art.checklist'),
      value: t('tutorial.art.checklistValue'),
      width: 'w-2/5',
    },
    {
      icon: Euro,
      label: t('tutorial.art.budget'),
      value: t('tutorial.art.budgetValue', {
        spent: formatPrice(585_000, locale),
        total: formatPrice(1_500_000, locale),
      }),
      width: 'w-2/5',
    },
    {
      icon: Users,
      label: t('tutorial.art.guests'),
      value: t('tutorial.art.guestsValue'),
      width: 'w-3/5',
    },
  ];
  return (
    <Panel className="overflow-hidden">
      <Image source={wedding} className="h-[84px] w-full" resizeMode="cover" />
      <View className="gap-3 px-4 pb-4 pt-3">
        <Text weight="bold">{t('tutorial.art.wedding')}</Text>
        {gauges.map(({ icon, label, value, width }) => (
          <View key={label} className="flex-row items-center gap-3">
            <RoundIcon icon={icon} />
            <View className="flex-1 gap-1.5">
              <View className="flex-row items-baseline justify-between gap-2">
                <Text size="sm" weight="bold">
                  {label}
                </Text>
                <Text size="xs" tone="muted">
                  {value}
                </Text>
              </View>
              <View className="h-[7px] rounded-full bg-muted">
                <View className={cn('h-full rounded-full bg-ochre', width)} />
              </View>
            </View>
          </View>
        ))}
      </View>
    </Panel>
  );
}

/** Prestataire 1 : sa page, en ligne. */
export function ProviderPageIllustration() {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const tags = [
    t('tutorial.art.tagWedding'),
    t('tutorial.art.tagBaptism'),
    t('tutorial.art.tagFrench'),
  ];
  return (
    <Panel className="overflow-hidden">
      <Image source={show} className="h-[130px] w-full" resizeMode="cover" />
      <View className="gap-2.5 px-4 pb-4 pt-3.5">
        <View className="flex-row items-center justify-between gap-2">
          <View className="flex-1">
            <Text weight="bold">Compagnie Akwaba</Text>
            <Text size="xs" tone="muted">
              {t('tutorial.art.place')}
            </Text>
          </View>
          <SuccessPill>{t('tutorial.art.online')}</SuccessPill>
        </View>
        <View className="flex-row gap-1.5">
          {tags.map((tag) => (
            <View key={tag} className="rounded-full bg-muted px-2.5 py-1">
              <Text size="xs" weight="bold" tone="muted">
                {tag}
              </Text>
            </View>
          ))}
        </View>
        <Text size="sm" weight="bold">
          {t('tutorial.art.from', { price: formatPrice(45_000, locale) })}
        </Text>
      </View>
    </Panel>
  );
}

/** Prestataire 2 : une demande reçue, puis le devis accepté. */
export function RequestIllustration() {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const colors = useThemeColors();
  const facts = [
    { icon: CalendarDays, text: t('tutorial.art.date') },
    { icon: Users, text: t('tutorial.art.guestCount') },
    {
      icon: Wallet,
      text: t('tutorial.art.budgetOf', { price: formatPrice(100_000, locale) }),
    },
  ];
  return (
    <View className="gap-3">
      <Panel className="gap-2.5 p-4">
        <View className="flex-row items-center justify-between">
          <View className="rounded-full bg-accent px-2.5 py-1">
            <Text size="xs" weight="bold" className="text-accent-foreground">
              {t('tutorial.art.newRequest')}
            </Text>
          </View>
          <Text size="xs" tone="muted">
            {t('tutorial.art.ago')}
          </Text>
        </View>
        <Text weight="bold">{t('tutorial.art.weddingIn')}</Text>
        <View className="flex-row flex-wrap gap-x-4 gap-y-1.5">
          {facts.map(({ icon: Icon, text }) => (
            <View key={text} className="flex-row items-center gap-1.5">
              <Icon size={16} color={colors['muted-foreground']} />
              <Text size="sm" tone="muted">
                {text}
              </Text>
            </View>
          ))}
        </View>
        <View className="flex-row">
          <FakeButton cta>{t('tutorial.art.makeQuote')}</FakeButton>
        </View>
      </Panel>
      <Panel className="ml-10 flex-row items-center gap-3 px-4 py-2.5">
        <RoundIcon icon={CircleCheck} success />
        <Text size="sm" weight="bold" className="flex-1">
          {t('tutorial.art.quoteAccepted')}
        </Text>
      </Panel>
    </View>
  );
}

const WEEKS = Array.from({ length: 5 }, (_, week) =>
  Array.from({ length: 7 }, (_, day) => week * 7 + day + 1),
);
const BOOKED = [6, 20];
const BLOCKED = [13, 14, 27, 28];

/** Prestataire 3 : un mois d'agenda, avec des jours réservés et des jours bloqués. */
export function AgendaIllustration() {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  return (
    <Panel className="gap-2 px-4 py-4">
      <Text weight="bold">{t('tutorial.art.month')}</Text>
      <View className="flex-row">
        {weekdayInitials(locale).map((day, index) => (
          <Text key={index} size="xs" weight="bold" tone="muted" className="flex-1 text-center">
            {day}
          </Text>
        ))}
      </View>
      {WEEKS.map((week) => (
        <View key={week[0]} className="flex-row gap-[3px]">
          {week.map((day) => (
            <View
              key={day}
              className={cn(
                'h-8 flex-1 items-center justify-center rounded-[10px]',
                BOOKED.includes(day) && 'bg-success',
                BLOCKED.includes(day) && 'bg-secondary',
              )}
            >
              {day <= 31 ? (
                <Text
                  size="xs"
                  weight="bold"
                  className={cn(
                    BOOKED.includes(day) && 'text-primary-foreground',
                    BLOCKED.includes(day) && 'text-muted-foreground line-through',
                  )}
                >
                  {String(day)}
                </Text>
              ) : null}
            </View>
          ))}
        </View>
      ))}
      <View className="flex-row gap-4">
        <Legend className="bg-success">{t('tutorial.art.booked')}</Legend>
        <Legend className="bg-secondary">{t('tutorial.art.blocked')}</Legend>
      </View>
    </Panel>
  );
}

function Legend({ className, children }: { className: string; children: string }) {
  return (
    <View className="flex-row items-center gap-1.5">
      <View className={cn('h-[13px] w-[13px] rounded', className)} />
      <Text size="xs" weight="bold">
        {children}
      </Text>
    </View>
  );
}
