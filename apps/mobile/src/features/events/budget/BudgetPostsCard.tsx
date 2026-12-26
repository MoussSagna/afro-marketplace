import {
  budgetPostBar,
  formatPrice,
  type BudgetLine,
  type BudgetPost,
  type Category,
  type EventFinancesSummary,
} from '@afro/common';
import { useRouter } from 'expo-router';
import {
  BadgeCheck,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Pencil,
  SlidersHorizontal,
  type LucideIcon,
} from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Badge, Button, Card, Heading, Text } from '@/components/ui';
import { useLanguage } from '@/i18n/useLanguage';
import { useThemeColors } from '@/theme/useTheme';
import { requestHref } from '../../requests/requestHref';
import { BudgetPostIcon } from './BudgetPostIcon';
import { useBudgetPostName } from './useBudgetPostName';

/** « Par poste » : pour chaque poste, l'engagé sur le prévu, et ses dépenses et devis en touchant la ligne. */
export function BudgetPostsCard({
  summary,
  categories,
  onSplit,
  onOpenLine,
}: {
  summary: EventFinancesSummary;
  categories: Category[];
  /** Absent : la carte du haut propose déjà de répartir. */
  onSplit?(): void;
  onOpenLine(line: BudgetLine): void;
}) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const colors = useThemeColors();
  const { posts, unallocated } = summary;
  return (
    <Card className="px-4 py-3">
      <View className="min-h-touch flex-row items-center justify-between gap-3 pb-2">
        <Heading level={2} className="flex-1">
          {t('events.budgetTab.byPost')}
        </Heading>
        {onSplit ? (
          <Button
            variant="outline"
            size="md"
            onPress={onSplit}
            icon={<SlidersHorizontal size={18} color={colors.primary} />}
          >
            {t('events.budgetTab.splitShort')}
          </Button>
        ) : null}
      </View>
      {posts.map((post) => (
        <PostRow key={post.key} post={post} categories={categories} onOpenLine={onOpenLine} />
      ))}
      {unallocated !== null && posts.some((p) => p.planned !== null) ? (
        <View
          accessible
          className="flex-row justify-between gap-3 border-t border-border pb-1 pt-3"
          testID="budget-unallocated"
        >
          <Text size="sm" tone={unallocated < 0 ? 'destructive' : 'muted'}>
            {t(unallocated < 0 ? 'events.budgetTab.overAllocated' : 'events.budgetTab.unallocated')}
          </Text>
          <Text size="sm" weight="bold" tone={unallocated < 0 ? 'destructive' : 'default'}>
            {formatPrice(Math.abs(unallocated), locale)}
          </Text>
        </View>
      ) : null}
    </Card>
  );
}

/** La phrase sous le nom d'un poste : ce qu'il faut savoir en premier. '' : rien à dire de plus. */
function usePostHint() {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const price = (cents: number) => formatPrice(cents, locale);
  return ({ planned, committed, quoted, over, lines, quotes }: BudgetPost): string => {
    if (planned !== null && over) {
      return t('events.budgetTab.tooMuch', { amount: price(committed - planned) });
    }
    const received =
      quotes.length > 0
        ? t('events.budgetTab.quotes', { count: quotes.length, amount: price(quoted) })
        : '';
    if (committed === 0) {
      return received || (planned === null ? '' : t('events.budgetTab.nothingYet'));
    }
    const left =
      planned === null
        ? t('events.budgetTab.expenses', { count: lines.length })
        : committed === planned
          ? t('events.budgetTab.allCommitted')
          : t('events.budgetTab.left', { amount: price(planned - committed) });
    return received ? `${left} · ${received}` : left;
  };
}

function PostRow({
  post,
  categories,
  onOpenLine,
}: {
  post: BudgetPost;
  categories: Category[];
  onOpenLine(line: BudgetLine): void;
}) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const router = useRouter();
  const colors = useThemeColors();
  const price = (cents: number) => formatPrice(cents, locale);
  // Déplié d'office s'il y a quelque chose à regarder : un devis à étudier, ou un dépassement.
  const worthALook = post.quotes.length > 0 || post.over;
  const [toggled, setToggled] = useState<boolean | null>(null);
  const expandable = post.lines.length + post.quotes.length > 0;
  const open = expandable && (toggled ?? worthALook);
  const name = useBudgetPostName(categories)(post);
  const hint = usePostHint()(post);
  const bar = budgetPostBar(post);
  const noAmount = post.planned === null && post.committed === 0;
  const outOf =
    post.planned === null ? '' : t('events.budgetTab.outOf', { amount: price(post.planned) });
  const Chevron = open ? ChevronUp : ChevronDown;

  return (
    <View testID="budget-post" className="border-t border-border py-3">
      <Pressable
        accessible
        accessibilityRole={expandable ? 'button' : undefined}
        accessibilityState={expandable ? { expanded: open } : undefined}
        accessibilityLabel={[
          name,
          hint,
          noAmount
            ? t('events.budgetTab.noAmount')
            : [price(post.committed), outOf].filter(Boolean).join(' '),
        ]
          .filter(Boolean)
          .join(', ')}
        disabled={!expandable}
        onPress={() => setToggled(!open)}
        className="min-h-touch flex-row items-center gap-3 active:opacity-70"
      >
        <BudgetPostIcon post={post} categories={categories} />
        <View className="flex-1">
          <Text weight="bold">{name}</Text>
          {hint ? (
            <Text
              size="sm"
              weight={post.over ? 'bold' : 'regular'}
              tone={post.over ? 'destructive' : 'muted'}
            >
              {hint}
            </Text>
          ) : null}
        </View>
        {noAmount ? (
          <Text size="sm" tone="muted">
            {t('events.budgetTab.noAmount')}
          </Text>
        ) : (
          <View className="items-end">
            <Text weight="bold" tone={post.over ? 'destructive' : 'default'}>
              {price(post.committed)}
            </Text>
            {outOf ? (
              <Text size="sm" tone="muted">
                {outOf}
              </Text>
            ) : null}
          </View>
        )}
        {expandable ? <Chevron size={20} color={colors.foreground} /> : null}
      </Pressable>
      {bar ? (
        <View className="mt-2.5 h-2 flex-row overflow-hidden rounded-full bg-muted">
          <View
            className={post.over ? 'bg-destructive' : 'bg-success'}
            style={{ width: `${bar.committed}%` }}
          />
          {/* Devis reçus : en gris, ce n'est pas encore une dépense. */}
          <View className="bg-muted-foreground/40" style={{ width: `${bar.quoted}%` }} />
        </View>
      ) : null}
      {open ? (
        <View className="mt-2.5">
          {post.quotes.map((quote) => (
            <LineRow
              key={quote.quoteRequestId}
              role="link"
              title={quote.providerName}
              hint={t('events.budgetTab.quoteLine')}
              badge={{ label: t('events.budgetTab.quoteBadge'), variant: 'warning' }}
              amount={price(quote.amount)}
              onPress={() => router.push(requestHref(quote.quoteRequestId))}
            />
          ))}
          {post.lines.map((line) => {
            const manual = line.source === 'manual';
            return (
              <LineRow
                key={line.id}
                role="button"
                title={line.label}
                icon={manual ? Pencil : BadgeCheck}
                hint={t(manual ? 'events.budgetTab.byYou' : 'events.budgetTab.acceptedQuote')}
                badge={
                  line.remaining === 0
                    ? { label: t('events.budgetTab.paidBadge'), variant: 'success' }
                    : line.paid > 0
                      ? {
                          label: t('events.budgetTab.left', { amount: price(line.remaining) }),
                          variant: 'muted',
                        }
                      : undefined
                }
                amount={price(line.amount)}
                onPress={() => onOpenLine(line)}
              />
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

/** Une dépense, ou un devis reçu, sous son poste. */
function LineRow({
  role,
  title,
  hint,
  icon: Icon,
  badge,
  amount,
  onPress,
}: {
  role: 'button' | 'link';
  title: string;
  hint: string;
  icon?: LucideIcon;
  badge?: { label: string; variant: 'warning' | 'success' | 'muted' };
  amount: string;
  onPress(): void;
}) {
  const colors = useThemeColors();
  return (
    <Pressable
      accessibilityRole={role}
      accessibilityLabel={[title, hint, badge?.label, amount].filter(Boolean).join(', ')}
      onPress={onPress}
      className="min-h-14 flex-row items-center gap-3 border-t border-border py-2 active:opacity-70"
    >
      <View className="flex-1">
        <Text size="sm" weight="bold">
          {title}
        </Text>
        <View className="flex-row items-center gap-1.5">
          {Icon ? <Icon size={13} color={colors['muted-foreground']} /> : null}
          <Text size="xs" tone="muted" className="flex-1">
            {hint}
          </Text>
        </View>
      </View>
      <View className="items-end gap-1">
        <Text size="sm" weight="bold">
          {amount}
        </Text>
        {badge ? (
          <Badge variant={badge.variant} className="self-end">
            {badge.label}
          </Badge>
        ) : null}
      </View>
      <ChevronRight size={16} color={colors['muted-foreground']} />
    </Pressable>
  );
}
