import {
  QUOTE_EXPIRING_DAYS,
  cancellationDeadlines,
  computeDepositAmount,
  formatPrice,
  projectQuote,
  quoteDaysLeft,
  useProvider,
  useProviderReviews,
  type BudgetPost,
  type CompareColumn,
  type EventFinancesSummary,
} from '@afro/common';
import { useRouter } from 'expo-router';
import { Check, MessageCircle } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Badge, Button, Card, Heading, Rating, Text } from '@/components/ui';
import { useLanguage } from '@/i18n/useLanguage';
import { shortDate, shortDateWithYear } from '@/lib/dates';
import { useThemeColors } from '@/theme/useTheme';
import { conversationHref } from '../../messaging/conversationHref';
import { profileHref } from '../../providers/profileHref';
import { requestHref } from '../../requests/requestHref';
import { CompareCell, type CellLine } from './CompareCell';

/** Ce que les lignes ont en commun. */
export interface CompareContext {
  /** Le jour, comme le serveur le compte (UTC). */
  today: string;
  event: { id: string; date: string; guestCount: number };
  summary: EventFinancesSummary;
  /** Le poste du budget de ce métier, et son nom ; absent si aucun montant n'y est rangé. */
  post?: BudgetPost;
  postName?: string;
  cheapestId?: string;
  bestRatedId?: string;
  busy: boolean;
  onRetain(column: CompareColumn): void;
  onDecline(column: CompareColumn): void;
  onRemove(column: CompareColumn): void;
}

type CellProps = { column: CompareColumn; ctx: CompareContext };

const nameOf = (column: CompareColumn) => column.entry.provider.displayName;

/** Deux devis face à face : le prix, puis une ligne par sujet, dans le même ordre que sur le site. */
export function CompareRows({ pair, ctx }: { pair: CompareColumn[]; ctx: CompareContext }) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const planned = ctx.post?.planned ?? null;
  const cells = (cell: (column: CompareColumn) => ReactNode) => (
    <View className="flex-row gap-3">
      {pair.map((column) => (
        <View key={column.entry.provider.id} className="flex-1">
          {cell(column)}
        </View>
      ))}
    </View>
  );
  const rows: { id: string; title: string; cell(column: CompareColumn): ReactNode }[] = [
    {
      id: 'budget',
      title: [
        ctx.postName
          ? t('events.compare.budgetPost', { name: ctx.postName })
          : t('events.compare.budget'),
        planned === null
          ? null
          : t('events.compare.planned', { amount: formatPrice(planned, locale) }),
      ]
        .filter(Boolean)
        .join(' · '),
      cell: (column) => <BudgetCell column={column} ctx={ctx} />,
    },
    {
      id: 'services',
      title: t('events.compare.services'),
      cell: (column) => (
        <CompareCell
          name={nameOf(column)}
          groups={column.quote.lines.map(({ label, quantity, unitPrice }) => [
            { text: label, kind: 'strong' },
            { text: formatPrice(quantity * unitPrice, locale), kind: 'muted' },
          ])}
        />
      ),
    },
    // Personne n'a rien précisé : la ligne n'apprend rien.
    ...(pair.some((c) => c.quote.conditions)
      ? [
          {
            id: 'details',
            title: t('events.compare.details'),
            cell: (column: CompareColumn) => (
              <CompareCell
                name={nameOf(column)}
                groups={[
                  [
                    column.quote.conditions
                      ? { text: column.quote.conditions }
                      : { text: t('events.compare.noDetails'), kind: 'muted' },
                  ],
                ]}
              />
            ),
          },
        ]
      : []),
    {
      id: 'reviews',
      title: t('events.compare.reviews'),
      cell: (column) => <ReviewsCell column={column} ctx={ctx} />,
    },
    {
      id: 'deposit',
      title: t('events.compare.deposit'),
      cell: (column) => <DepositCell column={column} />,
    },
    {
      id: 'cancellation',
      title: t('events.compare.ifCancelled'),
      cell: (column) => <CancellationCell column={column} ctx={ctx} />,
    },
    {
      id: 'validity',
      title: t('events.compare.validity'),
      cell: (column) => <ValidityCell column={column} ctx={ctx} />,
    },
    {
      id: 'choice',
      title: t('events.compare.choice'),
      cell: (column) => <ChoiceCell column={column} ctx={ctx} />,
    },
  ];

  return (
    <View className="gap-3 px-5">
      <Card className="p-4" testID="compare-total">
        {cells((column) => (
          <QuoteHead column={column} ctx={ctx} />
        ))}
      </Card>
      <Card className="p-0">
        {rows.map(({ id, title, cell }, index) => (
          <View
            key={id}
            testID={`compare-row-${id}`}
            className={index > 0 ? 'gap-2 border-t border-border p-4' : 'gap-2 p-4'}
          >
            <Heading level={3} className="text-sm text-primary">
              {title}
            </Heading>
            {cells(cell)}
          </View>
        ))}
      </Card>
    </View>
  );
}

/** Le total, le prix par invité, les pastilles et « Retenir » : la tête de chaque colonne. */
function QuoteHead({ column, ctx }: CellProps) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const colors = useThemeColors();
  const { entry, quote, request, expired } = column;
  const { provider } = entry;
  const guests = request.guestCount ?? ctx.event.guestCount;
  const retained = entry.status === 'retained';
  // L'événement a changé depuis la demande : le prix ne correspond plus tout à fait.
  const outdated = guests !== ctx.event.guestCount || request.eventDate !== ctx.event.date;
  const price = formatPrice(quote.totalAmount, locale);
  const perGuest = t('events.compare.perGuest', {
    amount: formatPrice(Math.round(quote.totalAmount / guests), locale),
  });
  const warning = outdated
    ? t('events.compare.outdated', {
        guests: t('events.guests', { count: guests }),
        date: shortDateWithYear(request.eventDate, locale),
      })
    : null;
  const badges = [
    expired ? { text: t('events.compare.expiredBadge'), variant: 'muted' as const } : null,
    ctx.cheapestId === provider.id
      ? { text: t('events.compare.cheapest'), variant: 'success' as const }
      : null,
    ctx.bestRatedId === provider.id
      ? { text: t('events.compare.bestRated'), variant: 'success' as const }
      : null,
  ].filter((b) => b !== null);
  const action = t(retained ? 'events.compare.retained' : 'events.compare.retain');

  return (
    <View className="flex-1 gap-2.5">
      <View
        accessible
        accessibilityLabel={`${provider.displayName} : ${[
          price,
          perGuest,
          warning,
          ...badges.map((b) => b.text),
        ]
          .filter(Boolean)
          .join(', ')}`}
        className="flex-1 gap-1.5"
      >
        <Text weight="bold" tone={expired ? 'muted' : 'default'} className="text-h2">
          {price}
        </Text>
        <Text size="xs" tone="muted">
          {perGuest}
        </Text>
        {warning ? (
          <Text size="xs" weight="bold" className="text-warning">
            {warning}
          </Text>
        ) : null}
        <View className="flex-row flex-wrap gap-1.5">
          {badges.map(({ text, variant }) => (
            <Badge key={text} variant={variant}>
              {text}
            </Badge>
          ))}
        </View>
      </View>
      {expired ? null : (
        <Button
          variant={retained ? 'secondary' : 'outline'}
          size="md"
          fullWidth
          className="px-2"
          disabled={ctx.busy}
          accessibilityState={{ selected: retained, disabled: ctx.busy }}
          accessibilityLabel={t('events.compare.actionLabel', {
            action,
            name: provider.displayName,
          })}
          onPress={() => ctx.onRetain(column)}
          icon={retained ? <Check size={16} color={colors['secondary-foreground']} /> : undefined}
        >
          {action}
        </Button>
      )}
    </View>
  );
}

function BudgetCell({ column, ctx }: CellProps) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const price = (cents: number) => formatPrice(Math.abs(cents), locale);
  const lines: CellLine[] = [];
  if (column.expired) {
    lines.push({ text: t('events.compare.notCounted'), kind: 'muted' });
  } else {
    const { postMargin, remaining } = projectQuote(
      ctx.summary,
      ctx.post ?? { planned: null, committed: 0 },
      column.quote.totalAmount,
    );
    if (postMargin !== null) {
      lines.push({
        text:
          postMargin === 0
            ? t('events.budgetTab.effectExact')
            : t(postMargin < 0 ? 'events.budgetTab.tooMuch' : 'events.budgetTab.effectMargin', {
                amount: price(postMargin),
              }),
        kind: postMargin < 0 ? 'bad' : 'good',
      });
    }
    if (remaining !== null) {
      lines.push(
        remaining < 0
          ? { text: t('events.compare.totalOver', { amount: price(remaining) }), kind: 'bad' }
          : { text: t('events.compare.totalLeft', { amount: price(remaining) }), kind: 'muted' },
      );
    } else if (postMargin === null) {
      lines.push({ text: t('events.compare.noBudget'), kind: 'muted' });
    }
  }
  return <CompareCell name={nameOf(column)} groups={[lines]} />;
}

function ReviewsCell({ column, ctx }: CellProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const { provider } = column.entry;
  const latest = useProviderReviews(provider.id).data?.find((r) => r.comment);
  if (provider.ratingCount === 0) {
    return (
      <CompareCell
        name={provider.displayName}
        groups={[[{ text: t('events.compare.noReviews'), kind: 'muted' }]]}
      />
    );
  }
  const read = t('events.compare.readReviews', { count: provider.ratingCount });
  return (
    <View className="gap-1">
      <Rating value={provider.ratingAverage} count={provider.ratingCount} />
      {latest ? (
        <View accessible className="gap-0.5">
          <Text size="sm" numberOfLines={4}>{`« ${latest.comment} »`}</Text>
          <Text size="xs" tone="muted">
            {`${latest.author.firstName} ${latest.author.lastNameInitial}`}
          </Text>
        </View>
      ) : null}
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={t('events.compare.actionLabel', {
          action: read,
          name: provider.displayName,
        })}
        onPress={() => router.push(profileHref(provider.slug, ctx.event.id, 'avis'))}
        className="min-h-touch justify-center active:opacity-70"
      >
        <Text size="sm" weight="bold" tone="primary" className="underline">
          {read}
        </Text>
      </Pressable>
    </View>
  );
}

function DepositCell({ column }: { column: CompareColumn }) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const { totalAmount, depositRate: percent } = column.quote;
  const deposit = computeDepositAmount(totalAmount, percent);
  const rest = formatPrice(totalAmount - deposit, locale);
  const lines: CellLine[] =
    deposit === 0
      ? [{ text: t('events.compare.noDeposit'), kind: 'strong' }]
      : [
          { text: formatPrice(deposit, locale), kind: 'strong' },
          {
            text:
              deposit < totalAmount
                ? t('events.compare.depositRest', { percent, rest })
                : t('events.compare.depositRate', { percent }),
            kind: 'muted',
          },
        ];
  return <CompareCell name={nameOf(column)} groups={[lines]} />;
}

function CancellationCell({ column, ctx }: CellProps) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  // La politique d'annulation est sur le profil complet (la carte du prestataire ne l'a pas).
  const { data, isError } = useProvider(column.entry.provider.slug);
  if (!data) {
    const text = isError ? t('events.compare.policyError') : '…';
    return <CompareCell name={nameOf(column)} groups={[[{ text, kind: 'muted' }]]} />;
  }
  const policy = data.profile.cancellationPolicy;
  const label = t(`cancellationPolicies.${policy}`);
  const parts = cancellationDeadlines(policy, column.request.eventDate, ctx.today).map(
    ({ refundPercent, until }) => {
      const date = shortDate(until, locale);
      if (refundPercent === 100) return t('events.compare.refundFull', { date });
      if (refundPercent === 50) return t('events.compare.refundHalf', { date });
      return t('events.compare.refundPart', { percent: refundPercent, date });
    },
  );
  return (
    <CompareCell
      name={nameOf(column)}
      groups={[
        [
          { text: label.charAt(0).toUpperCase() + label.slice(1), kind: 'strong' },
          {
            text: parts.length
              ? t('events.compare.refund', { parts: parts.join(', ') })
              : t('events.compare.noRefund'),
            kind: 'muted',
          },
        ],
      ]}
    />
  );
}

function ValidityCell({ column, ctx }: CellProps) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const date = shortDate(column.quote.validUntil, locale);
  const left = quoteDaysLeft(column.quote.validUntil, ctx.today);
  const lines: CellLine[] = column.expired
    ? [
        { text: t('events.compare.expiredBadge'), kind: 'expired' },
        { text: t('events.compare.wasValid', { date }), kind: 'muted' },
      ]
    : [
        { text: t('events.compare.until', { date }), kind: 'strong' },
        left > QUOTE_EXPIRING_DAYS
          ? { text: t('events.compare.moreDays', { count: left }), kind: 'muted' }
          : {
              text:
                left <= 0
                  ? t('events.compare.lastDay')
                  : t('events.compare.onlyDays', { count: left }),
              kind: 'soon',
            },
      ];
  return <CompareCell name={nameOf(column)} groups={[lines]} />;
}

/** Devis valable : le voir (pour l'accepter), écrire, refuser. Devis expiré : relancer ou retirer. */
function ChoiceCell({ column, ctx }: CellProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const colors = useThemeColors();
  const { conversationId, expired, request } = column;
  const label = (action: string) =>
    t('events.compare.actionLabel', { action, name: nameOf(column) });
  const button = { size: 'md', fullWidth: true, className: 'px-2' } as const;
  const openConversation = () => router.push(conversationHref(conversationId));

  if (expired) {
    return (
      <View className="gap-2">
        <Button
          {...button}
          variant="primary"
          accessibilityLabel={label(t('events.compare.askAgain'))}
          onPress={openConversation}
        >
          {t('events.compare.askAgain')}
        </Button>
        <Button
          {...button}
          variant="ghost"
          accessibilityLabel={label(t('events.compare.remove'))}
          onPress={() => ctx.onRemove(column)}
        >
          {t('events.compare.remove')}
        </Button>
      </View>
    );
  }
  return (
    <View className="gap-2">
      <Button
        {...button}
        accessibilityLabel={label(t('events.compare.seeQuote'))}
        onPress={() => router.push(requestHref(request.id))}
      >
        {t('events.compare.seeQuote')}
      </Button>
      <Button
        {...button}
        variant="outline"
        accessibilityLabel={label(t('events.compare.message'))}
        onPress={openConversation}
        icon={<MessageCircle size={16} color={colors.primary} />}
      >
        {t('events.compare.message')}
      </Button>
      <Button
        {...button}
        variant="ghost"
        accessibilityLabel={label(t('events.compare.decline'))}
        onPress={() => ctx.onDecline(column)}
      >
        {t('events.compare.decline')}
      </Button>
    </View>
  );
}
