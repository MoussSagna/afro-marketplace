import {
  ApiError,
  canRequestEventQuote,
  groupsToFind,
  useCategories,
  useDeleteEvent,
  useEvent,
  useRemoveEventProvider,
  useRestoreEvent,
  useSetEventProviderRetained,
  type EventDetails,
} from '@afro/common';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  EllipsisVertical,
  Pencil,
  Plus,
  Send,
  Trash2,
  TriangleAlert,
  UserRound,
  type LucideIcon,
} from 'lucide-react-native';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { AppBottomSheet, type AppBottomSheetRef } from '@/components/AppBottomSheet';
import { ConfirmModal } from '@/components/ConfirmModal';
import {
  DynamicHeader,
  HeaderButton,
  HeaderStatusBar,
  useDynamicHeader,
} from '@/components/dynamic-header';
import { QueryState } from '@/components/QueryState';
import { Button, Card, EmptyState, Heading, Text } from '@/components/ui';
import { useErrorText } from '@/i18n/useErrorText';
import { toast } from '@/stores/toasts';
import { palettes } from '@/theme/palette';
import { useThemeColors } from '@/theme/useTheme';
import { EventBottomBar } from './EventChrome';
import { EventBanner } from './detail/EventBanner';
import { EventBudgetCard } from './detail/EventBudgetCard';
import { EventProviderCard, type ProviderEntry } from './detail/EventProviderCard';
import { EventTabs, type EventTab } from './detail/EventTabs';
import { GroupsToFind } from './detail/GroupsToFind';

/**
 * « Mon événement » (/evenements/:id, par-dessus les onglets de l'app), comme sur le site : bandeau, onglets
 * Vue d'ensemble / Budget / Prestataires, jauge du budget, prestataires avec leur devis, « À trouver »
 * d'après les prestations souhaitées ; en bas « + » et « Demander les devis ». Modifier et Supprimer sont
 * dans le menu « ⋮ » du header dynamique.
 */
export function EventDetailScreen() {
  const { eventId = '' } = useLocalSearchParams<{ eventId: string }>();
  const { t } = useTranslation();
  const router = useRouter();
  const details = useEvent(eventId);
  const notFound = details.error instanceof ApiError && details.error.status === 404;

  if (notFound) {
    return (
      <View className="flex-1 justify-center bg-background">
        <EmptyState
          title={t('events.detail.notFound')}
          description={t('events.detail.notFoundHint')}
          action={
            <Button variant="outline" size="md" onPress={() => router.dismissTo('/evenements')}>
              {t('events.detail.backToList')}
            </Button>
          }
        />
      </View>
    );
  }
  return (
    <View className="flex-1 bg-background">
      <QueryState
        isPending={details.isPending}
        isError={details.isError}
        onRetry={() => void details.refetch()}
        loadingLabel={t('events.detail.loading')}
      >
        {details.data ? <EventDetailView details={details.data} /> : null}
      </QueryState>
    </View>
  );
}

/** Combien de prestataires dans la « Vue d'ensemble » (le reste : « Tout voir »). */
const OVERVIEW_PROVIDERS = 3;

function EventDetailView({ details }: { details: EventDetails }) {
  const { event, providers } = details;
  const { t } = useTranslation();
  const { apiError } = useErrorText();
  const router = useRouter();
  const header = useDynamicHeader();
  const colors = useThemeColors();
  const categories = useCategories().data ?? [];
  const [tab, setTab] = useState<EventTab>('apercu');
  const options = useRef<AppBottomSheetRef>(null);
  const [removing, setRemoving] = useState<ProviderEntry | null>(null);
  const [deleting, setDeleting] = useState(false);
  const remove = useRemoveEventProvider(event.id);
  const del = useDeleteEvent();
  const restore = useRestoreEvent();
  const retain = useSetEventProviderRetained(event.id);
  const toFind = groupsToFind(
    event.desiredGroups,
    providers.map((p) => p.provider.categoryIds),
    categories,
  );
  const canRequest = providers.some((p) => canRequestEventQuote(p.status));
  const addHref = {
    pathname: '/evenements/[eventId]/ajouter',
    params: { eventId: event.id },
  } as const;

  function confirmRemove() {
    if (!removing) return;
    const name = removing.provider.displayName;
    remove.mutate(removing.provider.id, {
      onSuccess: () => {
        setRemoving(null);
        toast({
          title: t('events.detail.removed'),
          description: t('events.detail.removedHint', { name }),
        });
      },
    });
  }

  function confirmDelete() {
    del.mutate(event.id, {
      onSuccess: () => {
        setDeleting(false);
        // Retour à « Mes événements » (l'onglet), en refermant les écrans de l'événement.
        router.dismissTo('/evenements');
        toast({
          title: t('events.detail.deleted'),
          description: t('events.detail.deletedHint'),
          action: {
            label: t('events.detail.undo'),
            // L'écran du détail n'est plus affiché : `mutateAsync`, pas un `onSuccess` de `mutate`.
            onPress: () =>
              void restore
                .mutateAsync(event.id)
                .then(() =>
                  toast({
                    title: t('events.detail.restored'),
                    description: t('events.detail.restoredHint', { name: event.name }),
                  }),
                )
                .catch(() => toast({ tone: 'info', title: t('events.detail.restoreFailed') })),
          },
        });
      },
    });
  }

  function toggleRetained(entry: ProviderEntry, retained: boolean) {
    const name = entry.provider.displayName;
    retain.mutate(
      { providerId: entry.provider.id, retained },
      {
        onSuccess: () =>
          toast(
            retained
              ? {
                  title: t('events.detail.retained'),
                  description: t('events.detail.retainedHint', { name }),
                }
              : {
                  title: t('events.detail.unretained'),
                  description: t('events.detail.unretainedHint', { name }),
                },
          ),
        onError: (error) =>
          toast({
            tone: 'info',
            title: t('events.detail.actionFailed'),
            description: apiError(error),
          }),
      },
    );
  }

  const providersSection = (limit = providers.length) => (
    <View className="gap-2.5">
      <View className="min-h-touch flex-row items-center justify-between gap-3">
        <Heading level={2} className="flex-1">
          {t('events.detail.myProviders', { count: providers.length })}
        </Heading>
        {providers.length > limit ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('events.detail.seeAllProviders')}
            onPress={() => setTab('prestataires')}
            hitSlop={8}
            className="min-h-touch justify-center active:opacity-70"
          >
            <Text size="sm" weight="bold" tone="primary">
              {t('events.detail.seeAll')}
            </Text>
          </Pressable>
        ) : null}
      </View>
      {providers.length === 0 ? (
        <Card className="items-center gap-2 px-5 py-6">
          <View className="h-12 w-12 items-center justify-center rounded-full bg-secondary">
            <UserRound size={22} color={colors.primary} />
          </View>
          <Text weight="bold">{t('events.detail.noProviders')}</Text>
          <Text size="sm" tone="muted" className="text-center">
            {t('events.detail.noProvidersHint')}
          </Text>
          <Button
            className="mt-2"
            size="md"
            onPress={() => router.push(addHref)}
            icon={<Plus size={18} color={colors['cta-foreground']} />}
          >
            {t('events.detail.addProvider')}
          </Button>
        </Card>
      ) : (
        providers
          .slice(0, limit)
          .map((entry) => (
            <EventProviderCard
              key={entry.link.id}
              entry={entry}
              categories={categories}
              busy={retain.isPending}
              onRemove={() => setRemoving(entry)}
              onRetain={(retained) => toggleRetained(entry, retained)}
            />
          ))
      )}
    </View>
  );

  return (
    <>
      <HeaderStatusBar progress={header.headerProps.progress} />
      <Animated.ScrollView
        className="flex-1"
        contentContainerClassName="pb-6"
        testID="event-detail"
        {...header.scrollProps}
      >
        <View {...header.contentProps}>
          <EventBanner event={event} titleProps={header.titleProps} />
          <View className="pt-4">
            <EventTabs value={tab} onChange={setTab} />
          </View>
          <View className="gap-5 px-5 pt-4">
            {tab === 'apercu' ? (
              <>
                {event.description ? (
                  <Text size="sm" tone="muted">
                    {event.description}
                  </Text>
                ) : null}
                <EventBudgetCard
                  details={details}
                  categories={categories}
                  onShowDetail={() => setTab('budget')}
                />
                {providersSection(OVERVIEW_PROVIDERS)}
              </>
            ) : null}
            {tab === 'budget' ? (
              <EventBudgetCard details={details} categories={categories} detailed />
            ) : null}
            {tab === 'prestataires' ? providersSection() : null}
            {tab !== 'budget' ? (
              <>
                <GroupsToFind eventId={event.id} groups={toFind} />
                <Text size="xs" tone="muted" className="text-center">
                  {t('events.detail.noBooking')}
                </Text>
              </>
            ) : null}
          </View>
        </View>
      </Animated.ScrollView>

      <DynamicHeader
        {...header.headerProps}
        title={event.name}
        onBack={() => (router.canGoBack() ? router.back() : router.replace('/evenements'))}
        actions={
          // Les ronds restent crème dans les deux thèmes : l'icône garde la couleur du thème clair.
          <HeaderButton
            label={t('events.detail.options')}
            onPress={() => options.current?.present()}
          >
            <EllipsisVertical size={20} color={palettes.light.foreground} />
          </HeaderButton>
        }
      />

      <EventBottomBar>
        <Button
          variant="outline"
          size="md"
          accessibilityLabel={t('events.detail.addProvider')}
          onPress={() => router.push(addHref)}
        >
          <Plus size={20} color={colors.primary} />
        </Button>
        <View className="flex-1">
          <Button
            size="md"
            fullWidth
            disabled={!canRequest}
            accessibilityHint={canRequest ? undefined : t('events.detail.requestQuotesDisabled')}
            onPress={() =>
              router.push({
                pathname: '/evenements/[eventId]/devis',
                params: { eventId: event.id },
              })
            }
            icon={<Send size={18} color={colors['cta-foreground']} />}
          >
            {t('events.detail.requestQuotes')}
          </Button>
        </View>
      </EventBottomBar>

      <AppBottomSheet
        ref={options}
        title={t('events.detail.options')}
        variant="settings"
        fitContent
      >
        <View className="px-3">
          <OptionRow
            icon={Pencil}
            label={t('events.detail.edit')}
            onPress={() => {
              options.current?.dismiss();
              router.push({
                pathname: '/evenements/[eventId]/modifier',
                params: { eventId: event.id },
              });
            }}
          />
          <OptionRow
            icon={Trash2}
            label={t('events.detail.delete')}
            danger
            onPress={() => {
              options.current?.dismiss();
              setDeleting(true);
            }}
          />
        </View>
      </AppBottomSheet>

      <ConfirmModal
        visible={!!removing}
        onCancel={() => setRemoving(null)}
        onConfirm={confirmRemove}
        icon={Trash2}
        title={t('events.detail.removeTitle')}
        message={t('events.detail.removeMessage', { name: removing?.provider.displayName ?? '' })}
        note={removing && removing.status !== 'added' ? t('events.detail.removeNote') : undefined}
        confirmLabel={t('events.detail.removeConfirm')}
        pending={remove.isPending}
        error={remove.isError ? t('events.detail.removeError') : null}
      />
      <ConfirmModal
        visible={deleting}
        onCancel={() => setDeleting(false)}
        onConfirm={confirmDelete}
        icon={TriangleAlert}
        tone="warning"
        title={t('events.detail.deleteTitle')}
        message={t('events.detail.deleteMessage', { name: event.name })}
        confirmLabel={t('events.detail.deleteConfirm')}
        pending={del.isPending}
        error={del.isError ? t('events.detail.deleteError') : null}
      />
    </>
  );
}

/** Une ligne du menu « ⋮ ». */
function OptionRow({
  icon: Icon,
  label,
  danger = false,
  onPress,
}: {
  icon: LucideIcon;
  label: string;
  danger?: boolean;
  onPress(): void;
}) {
  const colors = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className="min-h-[52px] flex-row items-center gap-3 rounded-xl px-3 active:bg-muted"
    >
      <Icon size={20} color={danger ? colors.destructive : colors.foreground} />
      <Text weight="semibold" tone={danger ? 'destructive' : 'default'}>
        {label}
      </Text>
    </Pressable>
  );
}
