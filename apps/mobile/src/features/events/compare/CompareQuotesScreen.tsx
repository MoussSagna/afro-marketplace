import {
  ApiError,
  compareColumns,
  comparePair,
  groupEventQuotes,
  providerGroupId,
  quoteHighlights,
  summarizeEventFinances,
  toIsoDate,
  useCategories,
  useDeclineQuote,
  useEvent,
  useEventFinances,
  useQuoteRequests,
  useRemoveEventProvider,
  useSetEventProviderRetained,
  type Category,
  type CompareColumn,
  type ComparePick,
  type EventDetails,
  type EventFinances,
  type QuoteRequestSummary,
} from '@afro/common';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { CircleCheck, Clock, FileX, Hourglass, Trash2, type LucideIcon } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ConfirmModal } from '@/components/ConfirmModal';
import { QueryState } from '@/components/QueryState';
import { Button, EmptyState, Text } from '@/components/ui';
import { useErrorText } from '@/i18n/useErrorText';
import { useLanguage } from '@/i18n/useLanguage';
import { longDay } from '@/lib/dates';
import { toast } from '@/stores/toasts';
import { useThemeColors } from '@/theme/useTheme';
import { requestHref } from '../../requests/requestHref';
import { useBudgetPostName } from '../budget/useBudgetPostName';
import { EventHeader } from '../EventChrome';
import { AcceptQuoteSheet } from './AcceptQuoteSheet';
import { ComparePicker } from './ComparePicker';
import { CompareRows, type CompareContext } from './CompareRows';
import { useCompareText } from './useCompareText';

/**
 * Comparer les devis reçus d'un même métier (/evenements/:id/comparer/:categorie, même adresse que sur le site) :
 * deux devis face à face, dont les noms restent en haut pendant le défilement.
 */
export function CompareQuotesScreen() {
  const { eventId = '', categorySlug = '' } = useLocalSearchParams<{
    eventId: string;
    categorySlug: string;
  }>();
  const { t } = useTranslation();
  const router = useRouter();
  const { title } = useCompareText();
  const details = useEvent(eventId);
  const requests = useQuoteRequests('client');
  const finances = useEventFinances(eventId);
  const categories = useCategories();
  const queries = [details, requests, finances, categories];
  const category = categories.data?.find((c) => c.slug === categorySlug && c.parentId);
  const eventHref = { pathname: '/evenements/[eventId]', params: { eventId } } as const;
  const missing =
    queries.some((q) => q.error instanceof ApiError && q.error.status === 404) ||
    (categories.data && !category);

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <EventHeader
        title={category ? title(category) : t('events.compare.compare')}
        fallback={eventHref}
      />
      {missing ? (
        <EmptyState
          className="flex-1"
          title={t('events.compare.notFound')}
          description={t('events.compare.notFoundHint')}
          action={
            <Button variant="outline" size="md" onPress={() => router.dismissTo(eventHref)}>
              {t('events.compare.backToEvent')}
            </Button>
          }
        />
      ) : (
        <QueryState
          isPending={queries.some((q) => q.isPending)}
          isError={queries.some((q) => q.isError)}
          onRetry={() => queries.filter((q) => q.isError).forEach((q) => void q.refetch())}
          loadingLabel={t('events.compare.loading')}
        >
          {details.data && requests.data && finances.data && categories.data && category ? (
            <CompareView
              details={details.data}
              requests={requests.data}
              finances={finances.data}
              categories={categories.data}
              category={category}
            />
          ) : null}
        </QueryState>
      )}
    </SafeAreaView>
  );
}

function CompareView({
  details,
  requests,
  finances,
  categories,
  category,
}: {
  details: EventDetails;
  requests: QuoteRequestSummary[];
  finances: EventFinances;
  categories: Category[];
  category: Category;
}) {
  const { event } = details;
  const { t } = useTranslation();
  const router = useRouter();
  const { locale } = useLanguage();
  const { apiError } = useErrorText();
  const { joinNames } = useCompareText();
  const postName = useBudgetPostName(categories);
  const [picked, setPicked] = useState<ComparePick>([]);
  const [accepting, setAccepting] = useState<CompareColumn | null>(null);
  // Le prestataire réservé pendant qu'on propose de prévenir les autres. `requestId` : où aller ensuite.
  const [warning, setWarning] = useState<{ bookedName: string; requestId?: string } | null>(null);
  const [declining, setDeclining] = useState<CompareColumn | null>(null);
  const [removing, setRemoving] = useState<CompareColumn | null>(null);
  const decline = useDeclineQuote(declining?.quote.id ?? '');
  const remove = useRemoveEventProvider(event.id);
  const retain = useSetEventProviderRetained(event.id);

  const { received, waiting, booked } = groupEventQuotes(details.providers, categories).find(
    (g) => g.category.id === category.id,
  ) ?? { received: [], waiting: [], booked: [] };
  const columns = compareColumns({ received }, requests);
  const expired = columns.filter((c) => c.expired).map((c) => c.entry);
  const valid = columns.filter((c) => !c.expired);
  const names = (entries: { provider: { displayName: string } }[]) => ({
    count: entries.length,
    names: joinNames(entries.map((e) => e.provider.displayName)),
  });

  const summary = summarizeEventFinances({ details, finances, categories });
  const groupId = providerGroupId([category.id], categories);
  const post = summary.posts.find((p) => p.groupId !== undefined && p.groupId === groupId);
  const ctx: CompareContext = {
    today: toIsoDate(new Date()),
    event,
    summary,
    post,
    postName: post && postName(post),
    ...quoteHighlights({ received }),
    busy: retain.isPending,
    onRetain: ({ entry: { provider, status } }) =>
      retain.mutate(
        { providerId: provider.id, retained: status !== 'retained' },
        {
          onError: (error) =>
            toast({
              tone: 'info',
              title: t('events.detail.actionFailed'),
              description: apiError(error),
            }),
        },
      ),
    onAccept: setAccepting,
    onDecline: setDeclining,
    onRemove: setRemoving,
  };

  /** Réservé : s'il reste d'autres devis à refuser, on le propose avant d'aller à la réservation. */
  function onAccepted({ entry, request }: CompareColumn) {
    const bookedName = entry.provider.displayName;
    setAccepting(null);
    if (valid.some((c) => c.request.id !== request.id)) {
      setWarning({ bookedName, requestId: request.id });
      return;
    }
    toast({ title: t('events.compare.bookedToast'), description: bookedName });
    router.push(requestHref(request.id));
  }

  return (
    <>
      <ScrollView
        contentContainerClassName="gap-3 pb-10"
        // Les noms des deux devis restent en haut (le deuxième bloc, toujours présent).
        stickyHeaderIndices={[1]}
        testID="compare-quotes"
      >
        <View className="gap-3 px-5">
          {columns.length > 0 ? (
            <Text size="sm" tone="muted">
              {t('events.compare.subtitle', {
                quotes: t('events.compare.received', { count: columns.length }),
                guests: t('events.guests', { count: event.guestCount }),
                date: longDay(event.date, locale),
                city: event.city,
              })}
            </Text>
          ) : null}
          {booked.length > 0 ? (
            <Note
              icon={CircleCheck}
              title={t('events.compare.booked', names(booked))}
              action={
                valid.length > 0
                  ? {
                      label: t('events.compare.warn', { count: valid.length }),
                      onPress: () => setWarning({ bookedName: booked[0]!.provider.displayName }),
                    }
                  : undefined
              }
            />
          ) : null}
          {expired.length > 0 ? (
            <Note
              icon={Clock}
              title={t('events.compare.expired', names(expired))}
              hint={t('events.compare.expiredHint', { count: expired.length })}
            />
          ) : null}
          {columns.length > 2 ? (
            <Text size="sm" tone="muted">
              {t('events.compare.pickHint')}
            </Text>
          ) : null}
        </View>
        <View>
          {columns.length > 0 ? (
            <ComparePicker columns={columns} picked={picked} onPick={setPicked} />
          ) : null}
        </View>
        {columns.length > 0 ? (
          <CompareRows pair={comparePair(columns, picked)} ctx={ctx} />
        ) : (
          <EmptyState
            title={t('events.compare.empty')}
            description={t('events.compare.emptyHint')}
          />
        )}
        {waiting.length > 0 ? (
          <View className="px-5">
            <Note
              icon={Hourglass}
              title={t('events.compare.waiting', names(waiting))}
              hint={t('events.compare.waitingHint', { count: waiting.length })}
            />
          </View>
        ) : null}
      </ScrollView>

      <AcceptQuoteSheet
        column={accepting}
        warning={warning}
        category={category}
        others={valid.filter((c) => c.request.id !== warning?.requestId)}
        ctx={ctx}
        onClose={() => setAccepting(null)}
        onAccepted={onAccepted}
        onDone={() => {
          setWarning(null);
          if (warning?.requestId) router.push(requestHref(warning.requestId));
        }}
      />
      <ConfirmModal
        visible={!!declining}
        onCancel={() => {
          setDeclining(null);
          decline.reset();
        }}
        onConfirm={() =>
          decline.mutate(undefined, {
            onSuccess: () => {
              setDeclining(null);
              toast({ title: t('events.compare.declined') });
            },
          })
        }
        icon={FileX}
        title={t('events.compare.declineTitle')}
        message={t('events.compare.declineMessage', {
          name: declining?.entry.provider.displayName ?? '',
        })}
        note={t('events.compare.declineNote')}
        confirmLabel={t('events.compare.decline')}
        pending={decline.isPending}
        error={decline.isError ? apiError(decline.error) : null}
      />
      <ConfirmModal
        visible={!!removing}
        onCancel={() => {
          setRemoving(null);
          remove.reset();
        }}
        onConfirm={() =>
          removing &&
          remove.mutate(removing.entry.provider.id, {
            onSuccess: () => {
              setRemoving(null);
              toast({ title: t('events.detail.removed') });
            },
          })
        }
        icon={Trash2}
        title={t('events.detail.removeTitle')}
        message={t('events.detail.removeMessage', {
          name: removing?.entry.provider.displayName ?? '',
        })}
        note={t('events.detail.removeNote')}
        confirmLabel={t('events.detail.removeConfirm')}
        pending={remove.isPending}
        error={remove.isError ? t('events.detail.removeError') : null}
      />
    </>
  );
}

/** Un mot d'information sur fond doux : « … est réservé », « … a expiré », « … n'a pas encore répondu ». */
function Note({
  icon: Icon,
  title,
  hint,
  action,
}: {
  icon: LucideIcon;
  title: string;
  hint?: string;
  action?: { label: string; onPress(): void };
}) {
  const colors = useThemeColors();
  return (
    <View className="flex-row gap-3 rounded-2xl bg-muted p-3.5">
      <Icon size={18} color={colors['muted-foreground']} />
      <View className="flex-1">
        <View accessible>
          <Text size="sm" weight="bold">
            {title}
          </Text>
          {hint ? (
            <Text size="sm" tone="muted">
              {hint}
            </Text>
          ) : null}
        </View>
        {action ? (
          <Pressable
            accessibilityRole="button"
            onPress={action.onPress}
            className="min-h-touch justify-center self-start active:opacity-70"
          >
            <Text size="sm" weight="bold" tone="primary" className="underline">
              {action.label}
            </Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}
