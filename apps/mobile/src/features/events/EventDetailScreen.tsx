import {
  ApiError,
  EVENT_TASKS_MAX,
  canRequestEventQuote,
  groupEventQuotes,
  groupsToFind,
  groupsWithoutOpenNeed,
  isWorthComparing,
  summarizeEventChecklist,
  useCategories,
  useEvent,
  useEventChecklist,
  useEventNeeds,
  useRemoveEventProvider,
  useSetEventProviderRetained,
  type EventDetails,
} from '@afro/common';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Check, EllipsisVertical, Plus, Send, Trash2, UserRound } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import Animated from 'react-native-reanimated';
import type { AppBottomSheetRef } from '@/components/AppBottomSheet';
import { ConfirmModal } from '@/components/ConfirmModal';
import {
  DynamicHeader,
  HeaderButton,
  HeaderStatusBar,
  useDynamicHeader,
} from '@/components/dynamic-header';
import { QueryState } from '@/components/QueryState';
import { Button, Card, EmptyState, Heading, Text } from '@/components/ui';
import { todayIso } from '@/lib/dates';
import { useErrorText } from '@/i18n/useErrorText';
import { toast } from '@/stores/toasts';
import { palettes } from '@/theme/palette';
import { useThemeColors } from '@/theme/useTheme';
import { DeleteEventModal } from './DeleteEventModal';
import { BudgetTab } from './budget/BudgetTab';
import { ChecklistTab } from './checklist/ChecklistTab';
import { UpcomingTasksCard } from './checklist/UpcomingTasksCard';
import { useChecklistStart } from './checklist/useChecklistStart';
import { CompareQuotesCard } from './compare/CompareQuotesCard';
import { EventBottomBar } from './EventChrome';
import { EventOptionsSheet } from './EventOptionsSheet';
import { EventBanner } from './detail/EventBanner';
import { EventBudgetCard } from './detail/EventBudgetCard';
import { EventProviderCard, type ProviderEntry } from './detail/EventProviderCard';
import { EventTabs, type EventTab } from './detail/EventTabs';
import { GroupsToFind } from './detail/GroupsToFind';
import { GuestsBottomBar } from './guests/GuestsBottomBar';
import { GuestsTab } from './guests/GuestsTab';
import { EventNeedsSection } from './needs/EventNeedsSection';
import { useGuestSelection } from './guests/useGuestSelection';

/**
 * « Mon événement » (/evenements/:id, par-dessus les onglets de l'app), comme sur le site : bandeau, onglets
 * Vue d'ensemble / Checklist / Budget / Prestataires / Invités, jauge du budget, prestataires avec leur devis, « À trouver »
 * d'après les prestations souhaitées ; en bas, l'action de l'onglet (« Demander les devis », « Ajouter une dépense »…). Modifier et Supprimer sont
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
  const [addingGuest, setAddingGuest] = useState(false);
  /** La tâche touchée dans « À faire bientôt » : l'onglet « Checklist » s'ouvre dessus. */
  const [openTaskId, setOpenTaskId] = useState<string>();
  const [addingTask, setAddingTask] = useState(false);
  const [addingExpense, setAddingExpense] = useState(false);
  const guestSelection = useGuestSelection();
  const remove = useRemoveEventProvider(event.id);
  const retain = useSetEventProviderRetained(event.id);
  const needs = useEventNeeds(event.id);
  const checklist = useEventChecklist(event.id).data;
  const checklistStart = useChecklistStart(event);
  const today = todayIso();
  const urgentTasks = checklist ? summarizeEventChecklist(checklist, today).urgent : 0;
  const tasksFull = (checklist?.tasks.length ?? 0) >= EVENT_TASKS_MAX;
  // Une famille dont un besoin est en ligne n'est plus « à trouver » : elle est dans « Mes besoins publiés ».
  const toFind = groupsWithoutOpenNeed(
    groupsToFind(
      event.desiredGroups,
      providers.map((p) => p.provider.categoryIds),
      categories,
    ),
    needs.data ?? [],
    event,
    categories,
    today,
  );
  const canRequest = providers.some((p) => canRequestEventQuote(p.status));
  const addHref = {
    pathname: '/evenements/[eventId]/ajouter',
    params: { eventId: event.id },
  } as const;

  function changeTab(next: EventTab, taskId?: string) {
    // Quitter l'onglet « Invités » abandonne la sélection en cours.
    guestSelection.stop();
    setOpenTaskId(taskId);
    setTab(next);
  }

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
        // La recherche des invités : le champ reste au-dessus du clavier, un toucher sur une carte suffit.
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        {...header.scrollProps}
      >
        <View {...header.contentProps}>
          <EventBanner event={event} titleProps={header.titleProps} />
          <View className="pt-4">
            <EventTabs value={tab} onChange={(next) => changeTab(next)} urgentTasks={urgentTasks} />
          </View>
          <View className="gap-5 px-5 pt-4">
            {tab === 'apercu' ? (
              <>
                {event.description ? (
                  <Text size="sm" tone="muted">
                    {event.description}
                  </Text>
                ) : null}
                {checklist ? (
                  <UpcomingTasksCard
                    event={event}
                    checklist={checklist}
                    onShowChecklist={(taskId) => changeTab('checklist', taskId)}
                  />
                ) : null}
                <EventBudgetCard details={details} onShowDetail={() => setTab('budget')} />
                {providersSection(OVERVIEW_PROVIDERS)}
              </>
            ) : null}
            {tab === 'checklist' ? (
              <ChecklistTab
                event={event}
                categories={categories}
                start={checklistStart}
                initialTaskId={openTaskId}
                adding={addingTask}
                onAddingChange={setAddingTask}
                onTab={(next) => changeTab(next)}
              />
            ) : null}
            {tab === 'budget' ? (
              <BudgetTab
                details={details}
                adding={addingExpense}
                onAddingChange={setAddingExpense}
              />
            ) : null}
            {tab === 'prestataires' ? (
              <>
                {groupEventQuotes(providers, categories)
                  .filter(isWorthComparing)
                  .map((group) => (
                    <CompareQuotesCard key={group.category.id} eventId={event.id} group={group} />
                  ))}
                {providersSection()}
              </>
            ) : null}
            {tab === 'invites' ? (
              <GuestsTab
                event={event}
                adding={addingGuest}
                onAddingChange={setAddingGuest}
                selection={guestSelection}
              />
            ) : null}
            {tab === 'apercu' || tab === 'prestataires' ? (
              <>
                <EventNeedsSection event={event} categories={categories} />
                {/* Après les besoins : sinon une famille déjà publiée apparaîtrait un instant. */}
                {needs.isPending ? null : (
                  <GroupsToFind
                    eventId={event.id}
                    groups={toFind}
                    canPublish={event.date >= today}
                  />
                )}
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

      {tab === 'invites' ? (
        <GuestsBottomBar
          event={event}
          selection={guestSelection}
          onAdd={() => setAddingGuest(true)}
          onImport={() =>
            router.push({
              pathname: '/evenements/[eventId]/importer',
              params: { eventId: event.id },
            })
          }
        />
      ) : tab === 'checklist' ? (
        checklist ? (
          <EventBottomBar>
            {checklist.started ? (
              <Button
                size="md"
                fullWidth
                className="flex-1"
                disabled={tasksFull}
                accessibilityHint={
                  tasksFull ? t('events.checklist.full', { count: EVENT_TASKS_MAX }) : undefined
                }
                onPress={() => setAddingTask(true)}
                icon={<Plus size={18} color={colors['cta-foreground']} />}
              >
                {t('events.checklist.addTask')}
              </Button>
            ) : (
              <Button
                size="md"
                fullWidth
                className="flex-1"
                loading={checklistStart.pending}
                onPress={() => checklistStart.begin()}
                icon={<Check size={18} color={colors['cta-foreground']} />}
              >
                {t('events.checklist.useList')}
              </Button>
            )}
          </EventBottomBar>
        ) : null
      ) : tab === 'budget' ? (
        <EventBottomBar>
          <Button
            size="md"
            fullWidth
            className="flex-1"
            onPress={() => setAddingExpense(true)}
            icon={<Plus size={18} color={colors['cta-foreground']} />}
          >
            {t('events.budgetTab.addExpense')}
          </Button>
        </EventBottomBar>
      ) : (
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
      )}

      <EventOptionsSheet ref={options} eventId={event.id} onDelete={() => setDeleting(true)} />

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
      <DeleteEventModal
        event={deleting ? event : null}
        onClose={() => setDeleting(false)}
        // Retour à « Mes événements » (l'onglet), en refermant les écrans de l'événement.
        onDeleted={() => router.dismissTo('/evenements')}
      />
    </>
  );
}
