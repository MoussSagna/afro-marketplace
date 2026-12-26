import { formatPrice } from '@afro/common';
import { Bell, FileText, Search, type LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, View } from 'react-native';
import { Text } from '@/components/ui';
import { useLanguage } from '@/i18n/useLanguage';
import { cn } from '@/lib/cn';
import { palettes } from '@/theme/palette';
import dancer from '../../../assets/images/categories/musique-animation.webp';

/*
 * Les morceaux d'app posés sur les photos de l'onboarding, dessinés avec les vrais textes et les vraies couleurs
 * de l'app (toujours en clair : ils sont sur une photo). Décoratifs : la page les cache à VoiceOver. Noms et
 * chiffres : exemples.
 */

function Panel({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <View
      className={cn('rounded-[20px] bg-card px-4 py-3.5', className)}
      style={{ boxShadow: '0 14px 34px rgba(20, 10, 5, 0.36)' }}
    >
      {children}
    </View>
  );
}

function RoundIcon({ icon: Icon, sun = false }: { icon: LucideIcon; sun?: boolean }) {
  return (
    <View
      className={cn(
        'h-[42px] w-[42px] items-center justify-center rounded-full',
        sun ? 'bg-cta' : 'bg-muted',
      )}
    >
      <Icon size={19} color={sun ? palettes.light['cta-foreground'] : palettes.light.primary} />
    </View>
  );
}

function SuccessPill({ children }: { children: string }) {
  return (
    <View className="rounded-full bg-success-muted px-2.5 py-1">
      <Text size="xs" weight="bold" tone="success">
        {children}
      </Text>
    </View>
  );
}

/** Deux lignes de texte, à côté d'une icône. */
function Lines({ title, text }: { title: string; text: string }) {
  return (
    <View className="flex-1">
      <Text size="sm" weight="bold" numberOfLines={1}>
        {title}
      </Text>
      <Text size="xs" tone="muted" numberOfLines={1}>
        {text}
      </Text>
    </View>
  );
}

/** Client 1 : la barre de recherche. */
export function SearchCard() {
  const { t } = useTranslation();
  return (
    <Panel className="flex-row items-center gap-3 rounded-full py-2 pl-6 pr-2">
      <Lines title={t('tutorial.art.search')} text={t('tutorial.art.where')} />
      <RoundIcon icon={Search} sun />
    </Panel>
  );
}

/** Client 2 : le devis reçu. */
export function QuoteCard() {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  return (
    <Panel className="flex-row items-center gap-3">
      <RoundIcon icon={FileText} />
      <View className="flex-1">
        <Text size="xs" tone="muted">
          {t('tutorial.art.quoteFrom')}
        </Text>
        <Text weight="bold" className="text-[25px] leading-8">
          {formatPrice(580_000, locale)}
        </Text>
      </View>
      <SuccessPill>{t('tutorial.art.received')}</SuccessPill>
    </Panel>
  );
}

/** Client 3 : où en est son événement. */
export function EventCard() {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const gauges = [
    {
      label: t('tutorial.art.checklist'),
      value: t('tutorial.art.checklistValue'),
      width: 'w-2/5',
    },
    {
      label: t('tutorial.art.budget'),
      value: t('tutorial.art.budgetValue', {
        spent: formatPrice(585_000, locale),
        total: formatPrice(1_500_000, locale),
      }),
      width: 'w-2/5',
    },
    { label: t('tutorial.art.guests'), value: t('tutorial.art.guestsValue'), width: 'w-3/5' },
  ];
  return (
    <Panel className="gap-2.5">
      {gauges.map(({ label, value, width }) => (
        <View key={label} className="gap-1">
          <View className="flex-row items-baseline justify-between gap-2">
            <Text size="sm" weight="bold">
              {label}
            </Text>
            <Text size="xs" tone="muted">
              {value}
            </Text>
          </View>
          <View className="h-1.5 rounded-full bg-muted">
            <View className={cn('h-full rounded-full bg-ochre', width)} />
          </View>
        </View>
      ))}
    </Panel>
  );
}

/** Prestataire 1 : sa page, en ligne. */
export function ProviderCard() {
  const { t } = useTranslation();
  return (
    <Panel className="flex-row items-center gap-3">
      <Image source={dancer} className="h-14 w-14 rounded-[14px]" resizeMode="cover" />
      <Lines title="Compagnie Akwaba" text={t('tutorial.art.place')} />
      <SuccessPill>{t('tutorial.art.online')}</SuccessPill>
    </Panel>
  );
}

/** Prestataire 2 : une demande reçue. */
export function RequestCard() {
  const { t } = useTranslation();
  return (
    <Panel className="flex-row items-center gap-3">
      <RoundIcon icon={Bell} />
      <Lines title={t('tutorial.art.newRequest')} text={t('tutorial.art.weddingIn')} />
      <Text size="xs" tone="muted">
        {t('tutorial.art.ago')}
      </Text>
    </Panel>
  );
}

const WEEKS = [
  [15, 16, 17, 18, 19, 20, 21],
  [22, 23, 24, 25, 26, 27, 28],
];
const BOOKED = [20, 27];
const BLOCKED = [21, 28];

/** Prestataire 3 : deux semaines d'agenda, avec des jours réservés et des jours bloqués. */
export function AgendaCard() {
  const { t } = useTranslation();
  return (
    <Panel className="gap-2">
      <View className="flex-row items-baseline justify-between gap-2">
        <Text size="sm" weight="bold">
          {t('tutorial.art.month')}
        </Text>
        <Text size="xs" tone="muted">
          {t('tutorial.art.bookings')}
        </Text>
      </View>
      {WEEKS.map((week) => (
        <View key={week[0]} className="flex-row gap-1">
          {week.map((day) => (
            <View
              key={day}
              className={cn(
                'h-[30px] flex-1 items-center justify-center rounded-[9px]',
                BOOKED.includes(day) && 'bg-success',
                BLOCKED.includes(day) && 'bg-secondary',
              )}
            >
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
            </View>
          ))}
        </View>
      ))}
    </Panel>
  );
}
