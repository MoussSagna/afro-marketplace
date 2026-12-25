import {
  ApiError,
  PLANNED_EVENT_TYPE_LABELS,
  canRequestEventQuote,
  daysBetween,
  formatPrice,
  groupEventQuotes,
  groupsToFind,
  isWorthComparing,
  summarizeEventChecklist,
  useCategories,
  useEvent,
  useEventChecklist,
  useEventGuests,
  useEventNeeds,
  useRemoveEventProvider,
  useSetEventProviderRetained,
  type Category,
  type EventDetails,
} from '@afro/common';
import {
  CalendarDays,
  Check,
  ChevronLeft,
  EllipsisVertical,
  Euro,
  FileText,
  LayoutGrid,
  ListChecks,
  MapPin,
  Pencil,
  Plus,
  Send,
  Trash2,
  Undo2,
  UserRound,
  UserRoundCheck,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router';
import { NotFoundPage } from '@/app/NotFoundPage';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import {
  MOBILE_PAGE_HEADER_HEIGHT,
  MobileHeaderButton,
  MobilePageHeader,
} from '@/components/layout/MobilePageHeader';
import { Rating } from '@/components/Rating';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useInView } from '@/hooks/useInView';
import { useIsPhone } from '@/hooks/useIsPhone';
import { usePageMeta } from '@/hooks/usePageMeta';
import { cn } from '@/lib/utils';
import { toast } from '@/stores/toasts';
import { EventProviderStatusBadge } from '../components/EventBadges';
import { GuestsTab } from '../components/guests/GuestsTab';
import { DeleteEventDialog } from '../components/DeleteEventDialog';
import { UpcomingTasksCard } from '../components/checklist/UpcomingTasksCard';
import { ChecklistTab } from '../components/checklist/ChecklistTab';
import { BudgetTab } from '../components/budget/BudgetTab';
import { CompareQuotesCard } from '../components/compare/CompareQuotesCard';
import { EventBudgetCard } from '../components/EventBudgetCard';
import { EventNeedsSection } from '../components/needs/EventNeedsSection';
import { ToFindSection } from '../components/needs/ToFindSection';
import { VerifiedIcon } from '../components/VerifiedIcon';
import {
  EVENT_TYPE_ICONS,
  OPENED_FROM_PAGE,
  daysUntilLabel,
  formatEventDay,
  plural,
  todayInParis,
} from '../lib/eventDisplay';
import { eventSearchUrl } from '../lib/eventSearch';
import { groupOfCategory, isOpenToday } from '../lib/needDisplay';

/**
 * « Mon événement » (refonte Événements, PR 3) : bandeau, onglets Vue d'ensemble / Checklist / Budget / Prestataires / Invités,
 * jauge du budget, prestataires avec leur devis, « À trouver » d'après les prestations souhaitées.
 */
export function EventDetailsPage() {
  const { eventId = '' } = useParams();
  const details = useEvent(eventId);
  // Chargés avec l'événement : arrivés après coup, ils pousseraient le reste de la page vers le bas.
  const needs = useEventNeeds(eventId);
  const checklist = useEventChecklist(eventId);
  usePageMeta(details.data?.event.name ?? 'Mon événement');

  if (details.isPending || (details.isSuccess && (needs.isPending || checklist.isPending))) {
    return (
      <div role="status" aria-label="Chargement" className="flex flex-col gap-5">
        <Skeleton className="h-52 rounded-[22px]" />
        <Skeleton className="h-11 w-80 rounded-full" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }
  if (details.isError) {
    if (details.error instanceof ApiError && details.error.status === 404) return <NotFoundPage />;
    return (
      <p role="alert" className="rounded-xl bg-red-50 p-4 text-destructive">
        Impossible de charger cet événement.
      </p>
    );
  }
  return <EventDetailsView details={details.data} />;
}

type ProviderEntry = EventDetails['providers'][number];

/** Les onglets de « Mon événement » (`?onglet=`). */
const TABS = [
  { id: 'apercu', label: 'Vue d’ensemble', icon: LayoutGrid },
  { id: 'checklist', label: 'Checklist', icon: ListChecks },
  { id: 'budget', label: 'Budget', icon: Euro },
  { id: 'prestataires', label: 'Prestataires', icon: Users },
  { id: 'invites', label: 'Invités', icon: UserRoundCheck },
] as const;
type TabId = (typeof TABS)[number]['id'];
const isTab = (value: string | null): value is TabId => TABS.some((t) => t.id === value);

/** Combien de prestataires dans la « Vue d'ensemble » (le reste : « Tout voir »). */
const OVERVIEW_PROVIDERS = 3;

function EventDetailsView({ details }: { details: EventDetails }) {
  const { event, providers } = details;
  const categories = useCategories().data ?? [];
  const needsQuery = useEventNeeds(event.id);
  const needs = needsQuery.data ?? [];
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const asked = params.get('onglet');
  const tab: TabId = isTab(asked) ? asked : 'apercu';
  const [removing, setRemoving] = useState<ProviderEntry | null>(null);
  const [deleting, setDeleting] = useState(false);
  // La tâche choisie dans « À faire bientôt », ouverte dans l'onglet « Checklist ».
  const [openTaskId, setOpenTaskId] = useState<string>();
  const remove = useRemoveEventProvider(event.id);
  const retain = useSetEventProviderRetained(event.id);
  const TypeIcon = EVENT_TYPE_ICONS[event.type];
  const isPhone = useIsPhone();
  const location = useLocation();
  // Le nombre d'invités enregistrés, sur l'onglet (la liste est chargée une fois, partagée avec l'onglet).
  const guestTotal = useEventGuests(event.id).data?.length;
  // Les tâches en retard ou à faire dans les 7 jours, sur l'onglet « Checklist ».
  const checklist = useEventChecklist(event.id).data;
  const urgentTasks = checklist ? summarizeEventChecklist(checklist, todayInParis()).urgent : 0;
  // Le h1 passé sous l'en-tête fixe du téléphone compte comme sorti de l'écran : le nom s'affiche au centre.
  const [titleRef, titleInView] = useInView<HTMLHeadingElement>(
    `-${MOBILE_PAGE_HEADER_HEIGHT}px 0px 0px 0px`,
  );
  // Retour : la page précédente du site ; arrivé directement (lien, rechargement : `key` « default »),
  // « Mes événements ».
  const goBack = () => void (location.key === 'default' ? navigate('/evenements') : navigate(-1));

  // Une famille dont un besoin est en ligne n'est plus « à trouver » : elle est dans « Mes besoins publiés ».
  const published = new Set(
    needs
      .filter((need) => isOpenToday(need, event))
      .map((need) => groupOfCategory(need.categoryId, categories)?.id),
  );
  const canPublish = event.date >= todayInParis();
  const toFind = groupsToFind(
    event.desiredGroups,
    providers.map((p) => p.provider.categoryIds),
    categories,
  ).filter((group) => !published.has(group.id));
  const canRequest = providers.some((p) => canRequestEventQuote(p.status));
  const comparable = groupEventQuotes(providers, categories).filter(isWorthComparing);
  // « Ajouter un prestataire » et « Trouver » : la recherche du site « pour cet événement ».
  const addUrl = eventSearchUrl(event);
  const editUrl = `/evenements/${event.id}/modifier`;

  // Téléphone : les onglets défilent de côté ; celui choisi est ramené au milieu (« Invités », le dernier, sortait
  // de l'écran en arrivant par un lien). Seule la rangée défile, jamais la page.
  const tabsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const list = tabsRef.current;
    const active = list?.querySelector<HTMLElement>('[data-state="active"]');
    if (!list || !active || list.scrollWidth <= list.clientWidth) return;
    const box = list.getBoundingClientRect();
    const item = active.getBoundingClientRect();
    list.scrollTo?.({
      left: list.scrollLeft + item.left - box.left - (box.width - item.width) / 2,
    });
    // Les pastilles arrivent après coup et élargissent leur onglet : on recentre alors.
  }, [tab, guestTotal, urgentTasks]);

  function showTab(id: TabId, taskId?: string) {
    setOpenTaskId(taskId);
    setParams(
      (p) => {
        if (id === 'apercu') p.delete('onglet');
        else p.set('onglet', id);
        return p;
      },
      { replace: true },
    );
    window.scrollTo?.({ top: 0 });
  }

  function confirmRemove() {
    if (!removing) return;
    const name = removing.provider.displayName;
    remove.mutate(removing.provider.id, {
      onSuccess: () => {
        setRemoving(null);
        toast({
          title: 'Prestataire retiré',
          description: `« ${name} » a été retiré de l’événement.`,
        });
      },
    });
  }

  function toggleRetained(entry: ProviderEntry, retained: boolean) {
    retain.mutate(
      { providerId: entry.provider.id, retained },
      {
        onSuccess: () =>
          toast(
            retained
              ? {
                  title: 'Prestataire retenu',
                  description: `« ${entry.provider.displayName} » fait partie de tes choix. Ce n’est pas une réservation.`,
                }
              : {
                  title: 'Choix retiré',
                  description: `« ${entry.provider.displayName} » n’est plus retenu.`,
                },
          ),
        onError: (error) =>
          toast({
            tone: 'info',
            title: 'Action impossible',
            description: error instanceof ApiError ? error.message : undefined,
          }),
      },
    );
  }

  const requestButton = (className = '') =>
    canRequest ? (
      <Button
        asChild
        variant="cta"
        size="lg"
        className={`h-12 rounded-full text-base has-[>svg]:px-5 ${className}`}
      >
        <Link to={`/evenements/${event.id}/devis`}>
          <Send aria-hidden />
          Demander les devis
        </Link>
      </Button>
    ) : (
      <Button
        variant="cta"
        size="lg"
        disabled
        className={`h-12 rounded-full text-base has-[>svg]:px-5 ${className}`}
        title="Ajoute d’abord un prestataire"
      >
        <Send aria-hidden />
        Demander les devis
      </Button>
    );

  const providersSection = (limit?: number) => (
    <section aria-labelledby="providers-title" className="flex min-w-0 flex-col gap-2.5">
      <div className="flex min-h-11 items-center justify-between gap-3 px-0.5">
        <h2 id="providers-title" className="font-sans text-lg font-extrabold">
          Mes prestataires{' '}
          <span className="font-semibold text-muted-foreground">({providers.length})</span>
        </h2>
        {limit !== undefined && providers.length > limit && (
          <button
            type="button"
            onClick={() => showTab('prestataires')}
            className="min-h-11 text-[15px] font-extrabold text-primary hover:underline"
          >
            Tout voir
          </button>
        )}
      </div>
      {providers.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-[20px] bg-card px-6 py-10 text-center shadow-card">
          <span className="flex size-12 items-center justify-center rounded-xl bg-muted text-primary">
            <UserRound className="size-6" aria-hidden />
          </span>
          <h3 className="text-lg font-bold">Aucun prestataire pour l’instant</h3>
          <p className="max-w-md text-muted-foreground">
            Ajoute les prestataires qui t’intéressent, puis envoie-leur une demande de devis en une
            fois.
          </p>
          <Button asChild variant="cta" size="lg" className="h-11 rounded-full has-[>svg]:px-5">
            <Link to={addUrl}>
              <Plus aria-hidden />
              Ajouter un prestataire
            </Link>
          </Button>
        </div>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {providers.slice(0, limit).map((entry) => (
            <ProviderRow
              key={entry.link.id}
              entry={entry}
              categories={categories}
              onRemove={() => setRemoving(entry)}
              onRetain={(retained) => toggleRetained(entry, retained)}
              busy={retain.isPending}
            />
          ))}
        </ul>
      )}
    </section>
  );

  const needsSection = needsQuery.isError ? (
    <p role="alert" className="rounded-xl bg-red-50 p-4 text-destructive">
      Impossible de charger tes besoins publiés. Réessaie dans un instant.
    </p>
  ) : (
    <EventNeedsSection
      event={event}
      needs={needs}
      categories={categories}
      canPublish={canPublish}
    />
  );

  const aside = (
    <aside className="flex flex-col gap-5 lg:sticky lg:top-24">
      <ToFindSection event={event} groups={toFind} canPublish={canPublish} />
      <div className="hidden flex-col gap-3 rounded-[20px] bg-card p-5 shadow-card sm:flex">
        {requestButton('w-full')}
        <Button
          asChild
          variant="outline"
          size="lg"
          className="h-12 w-full rounded-full text-base has-[>svg]:px-5"
        >
          <Link to={addUrl}>
            <Plus aria-hidden />
            Ajouter un prestataire
          </Link>
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          Wenzee ne prend ni réservation ni paiement ici : compare les devis et retiens tes
          prestataires.
        </p>
      </div>
    </aside>
  );

  const days = daysBetween(todayInParis(), event.date);

  /** Le menu « ⋮ » : un seul, dans l'en-tête sur téléphone, au-dessus du bandeau ailleurs. */
  const optionsMenu = (trigger: React.ReactElement) => (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-52 rounded-xl p-1.5">
        <DropdownMenuItem asChild className="min-h-11 text-[15px]">
          <Link to={editUrl} state={OPENED_FROM_PAGE}>
            <Pencil aria-hidden />
            Modifier l’événement
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem
          variant="destructive"
          className="min-h-11 text-[15px]"
          onSelect={() => setDeleting(true)}
        >
          <Trash2 aria-hidden />
          Supprimer l’événement
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <section aria-labelledby="event-title" className="flex flex-col gap-4 sm:gap-5">
      {isPhone ? (
        // Téléphone : l'en-tête de page (pas de navbar), comme la fiche prestataire.
        <MobilePageHeader
          title={event.name}
          showTitle={!titleInView}
          onBack={goBack}
          backLabel="Retour à mes événements"
          actions={optionsMenu(
            <MobileHeaderButton aria-label="Options">
              <EllipsisVertical className="size-5" strokeWidth={2.2} aria-hidden />
            </MobileHeaderButton>,
          )}
        />
      ) : (
        // Tablette et ordinateur : la navbar du site, puis le retour et les options au-dessus du bandeau.
        <div className="flex items-center gap-2">
          <Link
            to="/evenements"
            className="flex min-h-11 items-center gap-1.5 text-[15px] font-extrabold text-primary hover:underline"
          >
            <ChevronLeft className="size-[18px]" aria-hidden />
            Mes événements
          </Link>
          <span className="flex-1" />
          {optionsMenu(
            <Button
              variant="ghost"
              size="icon"
              aria-label="Options"
              className="size-11 rounded-xl border bg-card"
            >
              <EllipsisVertical className="size-[22px]" aria-hidden />
            </Button>,
          )}
        </div>
      )}

      {/* Bandeau : type, nom, date, lieu, invités, « Modifier ». */}
      {/* Téléphone : il passe sous l'en-tête fixe et touche le haut de l'écran (on annule les marges de la page),
          son contenu commence sous l'en-tête (64 px + zone de sécurité). */}
      <header
        className={cn(
          'relative overflow-hidden rounded-[22px] bg-[radial-gradient(circle_at_85%_30%,#e7a64a_0,#b8641f_30%,#5a2410_70%,#3d180b_100%)] px-[18px] pt-[18px] pb-16 text-primary-foreground md:min-h-[210px] md:px-8 md:py-7',
          'max-md:-mx-4 max-md:-mt-6 max-md:rounded-t-none max-md:pt-[calc(64px+env(safe-area-inset-top)+8px)] sm:max-md:-mt-8',
        )}
      >
        <svg
          aria-hidden
          viewBox="0 0 100 100"
          className="absolute top-8 -right-8 size-[190px] opacity-20 md:top-[-10px] md:right-10 md:size-[260px]"
        >
          <g fill="none" stroke="currentColor" strokeWidth="1.4">
            <circle cx="40" cy="55" r="22" />
            <circle cx="62" cy="55" r="22" />
            <circle cx="51" cy="55" r="36" />
          </g>
        </svg>
        <span className="relative inline-flex items-center gap-1.5 rounded-full bg-primary-foreground/20 px-3 py-1 text-[13px] font-extrabold">
          <TypeIcon className="size-3.5" aria-hidden />
          {PLANNED_EVENT_TYPE_LABELS[event.type]}
        </span>
        <h1
          ref={titleRef}
          id="event-title"
          className="relative mt-2.5 font-sans text-[25px] leading-tight font-extrabold md:text-[34px]"
        >
          {event.name}
        </h1>
        <ul className="relative mt-2.5 flex flex-col gap-1.5 text-sm font-semibold">
          <Meta icon={CalendarDays}>
            {formatEventDay(event.date)} · {daysUntilLabel(days)}
          </Meta>
          <Meta icon={MapPin}>
            {event.city} ({event.postalCode})
          </Meta>
          {/* Les invités PRÉVUS à la création : distincts des invités enregistrés (onglet « Invités »). */}
          <Meta icon={Users}>{plural(event.guestCount, 'invité')} prévus</Meta>
        </ul>
        <Link
          to={editUrl}
          state={OPENED_FROM_PAGE}
          className="absolute right-3.5 bottom-3.5 flex h-10 items-center gap-1.5 rounded-full bg-primary-foreground px-3.5 text-sm font-extrabold text-foreground hover:bg-muted md:right-6 md:bottom-6"
        >
          <Pencil className="size-[15px]" aria-hidden />
          Modifier
        </Link>
      </header>

      <Tabs value={tab} onValueChange={(v) => isTab(v) && showTab(v)} className="gap-0">
        <TabsList
          ref={tabsRef}
          aria-label="Sections de l’événement"
          data-testid="event-tabs"
          // Téléphone : collés sous l'en-tête fixe au défilement, avec un fond (toujours à portée de pouce).
          className="-mx-4 flex h-auto w-auto justify-start gap-1.5 overflow-x-auto rounded-none bg-transparent px-4 pb-1 [scrollbar-width:none] max-md:sticky max-md:top-[calc(64px+env(safe-area-inset-top))] max-md:z-30 max-md:bg-background/95 max-md:py-2 max-md:backdrop-blur-md sm:mx-0 sm:px-0 sm:max-md:-mx-4 sm:max-md:px-4"
        >
          {TABS.map(({ id, label, icon: Icon }) => (
            <TabsTrigger
              key={id}
              value={id}
              className="group h-11 flex-none gap-2 rounded-full px-4 text-[15px] font-bold text-foreground data-[state=active]:bg-[#5a2410] data-[state=active]:text-primary-foreground data-[state=active]:shadow-none [&_svg:not([class*='size-'])]:size-[18px]"
            >
              <Icon aria-hidden />
              {label}
              {id === 'checklist' && urgentTasks > 0 && (
                <>
                  <span
                    aria-hidden
                    className="flex h-[22px] min-w-[22px] items-center justify-center rounded-full bg-cta px-1.5 text-[13px] font-extrabold text-cta-foreground"
                  >
                    {urgentTasks}
                  </span>
                  <span className="sr-only"> ({urgentTasks} à faire maintenant)</span>
                </>
              )}
              {id === 'invites' && guestTotal !== undefined && guestTotal > 0 && (
                <>
                  <span
                    aria-hidden
                    className="rounded-full bg-muted px-1.5 text-xs font-black text-muted-foreground group-data-[state=active]:bg-primary-foreground/20 group-data-[state=active]:text-primary-foreground"
                  >
                    {guestTotal}
                  </span>
                  <span className="sr-only"> ({guestTotal})</span>
                </>
              )}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="apercu" className="mt-4">
          <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="flex min-w-0 flex-col gap-5">
              {checklist && (
                <UpcomingTasksCard
                  event={event}
                  checklist={checklist}
                  categories={categories}
                  onShowChecklist={(taskId) => showTab('checklist', taskId)}
                />
              )}
              <EventBudgetCard details={details} onShowDetail={() => showTab('budget')} />
              {needsSection}
              {providersSection(OVERVIEW_PROVIDERS)}
            </div>
            {aside}
          </div>
        </TabsContent>
        <TabsContent value="checklist" className="mt-4">
          <ChecklistTab event={event} initialTaskId={openTaskId} />
        </TabsContent>
        <TabsContent value="budget" className="mt-4">
          <BudgetTab details={details} />
        </TabsContent>
        <TabsContent value="invites" className="mt-4">
          <GuestsTab event={event} />
        </TabsContent>
        <TabsContent value="prestataires" className="mt-4">
          <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="flex min-w-0 flex-col gap-5">
              {comparable.map((group) => (
                <CompareQuotesCard key={group.category.id} eventId={event.id} group={group} />
              ))}
              {needsSection}
              {providersSection()}
            </div>
            {aside}
          </div>
        </TabsContent>
      </Tabs>

      {/* Téléphone : les deux actions restent sous le pouce, fixées en bas de l'écran (une barre `sticky` se
          décollait à la fin de son bloc). Posées dans <body> par un portail : le fondu d'arrivée de la page
          (`EventsLayout`, un `transform` sur <main>) déplacerait sinon une barre `fixed` avec la page. Leur place
          est réservée en bas de la page (`data-phone-action-bar`, `index.css`) : le dernier prestataire et le pied
          de page ne passent pas dessous. */}
      {/* « Checklist », « Budget » et « Invités » ont leurs propres actions (`ChecklistTab`…). */}
      {(tab === 'apercu' || tab === 'prestataires') &&
        createPortal(
          <div
            data-phone-action-bar
            className="fixed inset-x-0 bottom-0 z-30 flex gap-2.5 border-t bg-card px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:hidden"
          >
            <Button
              asChild
              variant="outline"
              size="lg"
              className="h-12 rounded-full has-[>svg]:px-3.5"
              aria-label="Ajouter un prestataire"
            >
              <Link to={addUrl}>
                <Plus aria-hidden />
              </Link>
            </Button>
            {requestButton('flex-1')}
          </div>,
          document.body,
        )}

      <ConfirmDialog
        open={!!removing}
        onOpenChange={(open) => !open && setRemoving(null)}
        icon={Trash2}
        title="Retirer le prestataire ?"
        description={
          <>
            Veux-tu vraiment retirer{' '}
            <strong className="text-foreground">« {removing?.provider.displayName} »</strong> de cet
            événement ?
          </>
        }
        note={
          removing && removing.status !== 'added'
            ? 'Sa demande de devis reste dans « Mes demandes » et dans la messagerie, mais n’est plus suivie ici.'
            : undefined
        }
        confirmLabel="Retirer"
        onConfirm={confirmRemove}
        pending={remove.isPending}
        error={
          remove.error instanceof ApiError
            ? remove.error.message
            : remove.isError
              ? 'Le retrait a échoué.'
              : null
        }
      />
      <DeleteEventDialog
        event={deleting ? event : null}
        onOpenChange={setDeleting}
        onDeleted={() => navigate('/evenements')}
      />
    </section>
  );
}

function Meta({ icon: Icon, children }: { icon: LucideIcon; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-2">
      <Icon className="size-4 shrink-0" aria-hidden />
      {children}
    </li>
  );
}

function ProviderRow({
  entry,
  categories,
  onRemove,
  onRetain,
  busy,
}: {
  entry: ProviderEntry;
  categories: Category[];
  onRemove(): void;
  onRetain(retained: boolean): void;
  busy: boolean;
}) {
  const { provider, status, link, latestQuote } = entry;
  const category = categories.find((c) => c.id === provider.categoryIds[0]);
  // Le montant du dernier devis (envoyé ou accepté), « devis expiré » passé sa date de validité ; « devis attendu » tant qu'il n'y en a pas.
  const amount =
    latestQuote && (latestQuote.status === 'sent' || latestQuote.status === 'accepted')
      ? formatPrice(latestQuote.totalAmount)
      : latestQuote?.status === 'expired'
        ? 'devis expiré'
        : status === 'requested'
          ? 'devis attendu'
          : null;
  // Une ligne d'actions seulement s'il y a quelque chose à montrer (un statut autre que « Ajouté », un bouton).
  const hasActions = status !== 'added' || Boolean(link.quoteRequestId);
  return (
    // Toute la carte mène à la fiche du prestataire (lien « étiré » sur le nom) ; les boutons passent
    // au-dessus (`relative z-10`) pour ne pas déclencher la navigation.
    <li className="group relative flex flex-wrap items-center gap-x-3.5 gap-y-2.5 rounded-[20px] bg-card p-2.5 pr-3 shadow-card transition-colors hover:bg-muted/40 sm:flex-nowrap sm:pl-3">
      <img
        src={provider.coverUrl}
        alt=""
        loading="lazy"
        className="size-[58px] shrink-0 rounded-[14px] bg-muted object-cover"
      />
      {/* Téléphone : la croix est en haut à droite, on garde de la place pour elle. */}
      <div className="min-w-0 flex-1 pr-9 sm:pr-0">
        <p className="flex items-center gap-1.5 font-bold">
          <Link
            to={`/prestataires/${provider.slug}`}
            className="truncate group-hover:text-primary after:absolute after:inset-0 after:rounded-[20px] focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring"
          >
            {provider.displayName}
          </Link>
          {provider.isProVerified && <VerifiedIcon />}
        </p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2.5 text-[13.5px] text-muted-foreground">
          {category && <span>{category.name}</span>}
          {amount && <b className="font-bold text-foreground tabular-nums">{amount}</b>}
          {provider.ratingCount > 0 && (
            <Rating value={provider.ratingAverage} count={provider.ratingCount} variant="compact" />
          )}
          <span className="flex items-center gap-1">
            <MapPin className="size-3.5" aria-hidden />
            {provider.city}
          </span>
        </p>
      </div>
      {hasActions && (
        <div className="relative z-10 ml-[72px] flex w-full items-center justify-between gap-2 sm:ml-0 sm:w-auto sm:justify-end">
          {/* « Ajouté » n'a pas de badge : il ressemblait à un bouton « + Ajouter » (retour de Mouss). */}
          {status !== 'added' && <EventProviderStatusBadge status={status} />}
          <div className="flex items-center gap-1">
            {status === 'received' && (
              <Button
                variant="ghost"
                size="sm"
                className="font-semibold"
                disabled={busy}
                onClick={() => onRetain(true)}
              >
                <Check aria-hidden />
                Retenir
              </Button>
            )}
            {status === 'retained' && (
              <Button
                variant="ghost"
                size="sm"
                className="font-semibold"
                disabled={busy}
                onClick={() => onRetain(false)}
              >
                <Undo2 aria-hidden />
                Ne plus retenir
              </Button>
            )}
            {link.quoteRequestId && (
              <Button asChild variant="ghost" size="sm" className="font-semibold text-primary">
                <Link
                  to={`/espace/demandes/${link.quoteRequestId}`}
                  aria-label={`Voir la demande à ${provider.displayName}`}
                >
                  <FileText aria-hidden />
                  <span className="hidden md:inline">Demande</span>
                </Link>
              </Button>
            )}
          </div>
        </div>
      )}
      {/* Téléphone : en haut à droite de la carte ; ordinateur : au bout de la ligne. */}
      <Button
        variant="ghost"
        size="icon"
        data-testid="remove-provider"
        className="absolute top-1.5 right-1.5 z-10 text-muted-foreground hover:bg-red-50 hover:text-destructive sm:relative sm:top-auto sm:right-auto"
        aria-label={`Retirer ${provider.displayName}`}
        onClick={onRemove}
      >
        <X aria-hidden />
      </Button>
    </li>
  );
}
