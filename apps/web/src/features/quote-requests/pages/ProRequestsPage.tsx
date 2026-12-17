import {
  EVENT_TYPE_LABELS,
  PROVIDER_REQUEST_TABS,
  REQUEST_DATE_FILTER_LABELS,
  REQUEST_SORT_LABELS,
  formatEventDate,
  formatTimeAgo,
  matchesRequestDate,
  matchesRequestSearch,
  pendingRequestFlag,
  providerRequestTab,
  requestBudgetLabel,
  sortRequests,
  useMyProviderProfile,
  useQuoteRequests,
  type ProviderRequestTab,
  type QuoteRequestSummary,
  type RequestDateFilter,
  type RequestSort,
} from '@afro/common';
import { ArrowRight, FilePlus2, FileText, Lightbulb, Search, SearchX } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { EmptyState } from '@/components/EmptyState';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useIsPhone } from '@/hooks/useIsPhone';
import { usePageMeta } from '@/hooks/usePageMeta';
import { cn } from '@/lib/utils';
import { ProRequestsPhone } from '../components/ProRequestsPhone';
import { RequestStatusBadge } from '../components/RequestStatusBadge';
import { SPACE_PATHS } from '../lib/spacePaths';

/** Les onglets, leur nom dans l'adresse (`?onglet=`) et leur message quand ils sont vides. */
const TABS: Record<ProviderRequestTab, { slug: string; label: string; empty: string }> = {
  toHandle: { slug: 'a-traiter', label: 'À traiter', empty: 'Aucune demande à traiter.' },
  quoted: { slug: 'devis-envoyes', label: 'Devis envoyés', empty: 'Aucun devis en attente.' },
  accepted: { slug: 'acceptees', label: 'Acceptées', empty: 'Pas encore de devis accepté.' },
  done: { slug: 'terminees', label: 'Terminées', empty: 'Aucune prestation terminée.' },
  closed: {
    slug: 'refusees',
    label: 'Refusées ou expirées',
    empty: 'Aucune demande refusée ou expirée.',
  },
};

const tabFromSlug = (slug: string | null): ProviderRequestTab =>
  PROVIDER_REQUEST_TABS.find((tab) => TABS[tab].slug === slug) ?? 'toHandle';

/** Le tri par défaut : le délai pour les demandes à traiter, la date de l'événement ailleurs. */
const defaultSort = (tab: ProviderRequestTab): RequestSort =>
  tab === 'toHandle' ? 'deadline' : tab === 'closed' ? 'recent' : 'eventDate';

const detailPath = (id: string) => `${SPACE_PATHS.provider.requests}/${id}`;

/**
 * « Demandes reçues » du prestataire (refonte du site, sprint 2, 15/12/2026, écran 2 de la maquette) :
 * 5 onglets, une recherche, un filtre par date d'événement et un tri. Sur ordinateur, un tableau
 * (client et événement, date, lieu, budget, reçue, statut, « Faire un devis ») ; sur téléphone (sprint T2,
 * 16/12/2026), `ProRequestsPhone` : sans titre visible, en-tête dynamique, cartes et panneau des filtres. L'onglet est gardé dans l'adresse (`?onglet=`) pour le retour.
 */
export function ProRequestsPage({ now: fixedNow }: { now?: Date }) {
  // L'heure est lue une fois (les tests la fixent) : les onglets ne bougent pas à chaque rendu.
  const [now] = useState(() => fixedNow ?? new Date());
  usePageMeta('Demandes reçues');
  const requests = useQuoteRequests('provider');
  const profile = useMyProviderProfile();
  const isPhone = useIsPhone();
  const [searchParams, setSearchParams] = useSearchParams();
  const current = tabFromSlug(searchParams.get('onglet'));
  const [query, setQuery] = useState('');
  const [dateFilter, setDateFilter] = useState<RequestDateFilter>('all');
  const [sort, setSort] = useState<RequestSort | null>(null);
  const activeSort = sort ?? defaultSort(current);

  const byTab = useMemo(() => {
    const groups = Object.fromEntries(
      PROVIDER_REQUEST_TABS.map((tab) => [tab, [] as QuoteRequestSummary[]]),
    ) as Record<ProviderRequestTab, QuoteRequestSummary[]>;
    for (const summary of requests.data ?? []) {
      groups[providerRequestTab(summary.request, now)].push(summary);
    }
    return groups;
  }, [requests.data, now]);

  const visible = sortRequests(
    byTab[current].filter(
      (s) => matchesRequestSearch(s, query) && matchesRequestDate(s.request, dateFilter, now),
    ),
    activeSort,
  );
  const filtering = query.trim() !== '' || dateFilter !== 'all';
  const changeTab = (tab: ProviderRequestTab) =>
    setSearchParams({ onglet: TABS[tab].slug }, { replace: true });
  const resetFilters = () => {
    setQuery('');
    setDateFilter('all');
  };
  const responseTime = profile.data?.profile.responseTimeHours;

  const tip = (
    <aside
      aria-label="Astuce"
      className="flex flex-col gap-4 rounded-2xl border bg-card p-5 shadow-card max-sm:grid max-sm:grid-cols-[auto_minmax(0,1fr)] max-sm:gap-x-3 max-sm:gap-y-2 max-sm:rounded-[20px] max-sm:p-4 sm:flex-row sm:items-center"
    >
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent/20 text-ochre max-sm:size-10">
        <Lightbulb aria-hidden className="size-5" />
      </span>
      <div className="flex-1">
        <p className="font-bold">Astuce : réponds vite</p>
        <p className="text-sm text-muted-foreground">
          Les clients acceptent plus souvent le premier devis reçu.
          {responseTime !== undefined && ` Ton délai moyen : ${responseTime} h.`}
        </p>
      </div>
      <button
        type="button"
        onClick={() => changeTab('closed')}
        className="inline-flex items-center gap-1.5 self-start text-sm font-bold text-primary hover:underline max-sm:col-start-2 max-sm:justify-self-start max-sm:text-left sm:self-center"
      >
        Voir les demandes refusées ou expirées
        <ArrowRight aria-hidden className="size-4" />
      </button>
    </aside>
  );

  return (
    <section aria-labelledby="requests-title" className="flex flex-col gap-6">
      {/* Sur téléphone, pas de titre visible : l'onglet « Demandes » du bas dit déjà où on est (maquette T2). */}
      <header className={cn('flex flex-col gap-1', isPhone && 'sr-only')}>
        <h1
          id="requests-title"
          className="font-display text-[28px] font-bold tracking-tight sm:text-[32px]"
        >
          Demandes reçues
        </h1>
        <p className="text-muted-foreground">
          Réponds sous 7 jours : passé ce délai, la demande expire.
        </p>
      </header>

      {requests.isPending && (
        <div className="flex flex-col gap-4" role="status" aria-label="Chargement">
          <Skeleton className="h-12 w-full max-w-2xl rounded-full" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      )}
      {requests.isError && (
        <p role="alert" className="rounded-xl bg-red-50 p-4 text-destructive">
          Impossible de charger les demandes. Réessaie dans un instant.
        </p>
      )}
      {requests.isSuccess && requests.data.length === 0 && (
        <EmptyState
          icon={FileText}
          title="Pas encore de demande reçue"
          description="Les demandes des clients arriveront ici. Un profil complet en reçoit plus !"
        />
      )}

      {requests.isSuccess && requests.data.length > 0 && isPhone && (
        <ProRequestsPhone
          tabs={TABS}
          byTab={byTab}
          current={current}
          onTabChange={changeTab}
          visible={visible}
          query={query}
          onQueryChange={setQuery}
          dateFilter={dateFilter}
          sort={activeSort}
          defaultSort={defaultSort(current)}
          onApply={(date, nextSort) => {
            setDateFilter(date);
            setSort(nextSort === defaultSort(current) ? null : nextSort);
          }}
          countWith={(date) =>
            byTab[current].filter(
              (s) => matchesRequestSearch(s, query) && matchesRequestDate(s.request, date, now),
            ).length
          }
          filtering={filtering}
          onReset={resetFilters}
          now={now}
          tip={tip}
        />
      )}

      {requests.isSuccess && requests.data.length > 0 && !isPhone && (
        <Tabs
          value={current}
          onValueChange={(value) => changeTab(value as ProviderRequestTab)}
          className="gap-5"
        >
          <div className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
            <TabsList className="h-auto w-max justify-start gap-1 rounded-none border-b bg-transparent p-0 md:w-full">
              {PROVIDER_REQUEST_TABS.map((tab) => (
                <TabsTrigger
                  key={tab}
                  value={tab}
                  className="relative h-11 flex-none rounded-none border-0 px-3.5 text-[15px] font-semibold text-muted-foreground after:absolute after:inset-x-0 after:-bottom-px after:h-[3px] after:rounded-full hover:text-foreground data-[state=active]:text-foreground data-[state=active]:shadow-none data-[state=active]:after:bg-primary"
                >
                  {TABS[tab].label}
                  <span
                    className={cn(
                      'min-w-6 rounded-full px-1.5 text-xs leading-5 font-bold',
                      tab === 'toHandle' && byTab[tab].length > 0
                        ? 'bg-accent text-accent-foreground'
                        : 'bg-secondary text-muted-foreground',
                    )}
                  >
                    {byTab[tab].length}
                  </span>
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          <div className="flex flex-col gap-3 md:flex-row">
            <div className="relative flex-1">
              <Search
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Chercher un client, une ville, un type d’événement…"
                aria-label="Chercher une demande"
                className="h-11 rounded-xl bg-card pl-10"
              />
            </div>
            <div className="flex gap-3">
              <NativeSelect
                aria-label="Date de l’événement"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value as RequestDateFilter)}
                className="h-11 rounded-xl font-semibold"
              >
                {Object.entries(REQUEST_DATE_FILTER_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </NativeSelect>
              <NativeSelect
                aria-label="Trier"
                value={activeSort}
                onChange={(e) => setSort(e.target.value as RequestSort)}
                className="h-11 rounded-xl font-semibold"
              >
                {Object.entries(REQUEST_SORT_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </NativeSelect>
            </div>
          </div>

          {PROVIDER_REQUEST_TABS.map((tab) => (
            <TabsContent key={tab} value={tab} className="flex flex-col gap-5">
              {visible.length === 0 ? (
                <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed bg-card/60 px-6 py-12 text-center">
                  <SearchX className="size-8 text-muted-foreground" aria-hidden />
                  <p className="text-muted-foreground">
                    {filtering ? 'Aucune demande ne correspond à ta recherche.' : TABS[tab].empty}
                  </p>
                  {filtering && (
                    <Button variant="outline" className="rounded-full" onClick={resetFilters}>
                      Effacer la recherche
                    </Button>
                  )}
                </div>
              ) : (
                <RequestsTable items={visible} now={now} />
              )}

              {tab === 'toHandle' && tip}
            </TabsContent>
          ))}
        </Tabs>
      )}
    </section>
  );
}

const TH = 'px-4 py-3 text-left text-xs font-bold tracking-wider text-muted-foreground uppercase';
const TD = 'px-4 py-4 align-middle';

/** Le tableau des demandes (ordinateur). Chaque ligne s'ouvre en cliquant sur le nom du client. */
function RequestsTable({ items, now }: { items: QuoteRequestSummary[]; now: Date }) {
  return (
    <div className="overflow-hidden rounded-2xl border bg-card shadow-card">
      <table className="w-full text-[15px]">
        <thead className="border-b">
          <tr>
            <th scope="col" className={TH}>
              Client et événement
            </th>
            <th scope="col" className={TH}>
              Date
            </th>
            <th scope="col" className={TH}>
              Lieu
            </th>
            <th scope="col" className={cn(TH, 'hidden xl:table-cell')}>
              Budget
            </th>
            <th scope="col" className={TH}>
              Reçue
            </th>
            <th scope="col" className={TH}>
              Statut
            </th>
            <th scope="col" className={TH}>
              <span className="sr-only">Action</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {items.map((summary) => (
            <RequestRow key={summary.request.id} summary={summary} now={now} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function RequestRow({ summary, now }: { summary: QuoteRequestSummary; now: Date }) {
  const { request, client } = summary;
  const name = `${client.firstName} ${client.lastNameInitial}`;
  const flag = pendingRequestFlag(request, now);
  const details = [
    EVENT_TYPE_LABELS[request.eventType],
    request.guestCount && `${request.guestCount} invités`,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <tr className="relative transition-colors hover:bg-muted/40">
      <td className={TD}>
        <div className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-secondary font-bold text-primary">
            {client.avatarUrl ? (
              <img src={client.avatarUrl} alt="" className="size-full object-cover" />
            ) : (
              <span aria-hidden>{client.firstName.charAt(0)}</span>
            )}
          </span>
          <div className="min-w-0">
            <Link
              to={detailPath(request.id)}
              className="font-bold outline-none after:absolute after:inset-0 focus-visible:underline"
            >
              {name}
            </Link>
            <p className="text-sm text-muted-foreground">{details}</p>
          </div>
        </div>
      </td>
      <td className={cn(TD, 'whitespace-nowrap')}>{formatEventDate(request.eventDate)}</td>
      <td className={TD}>{request.eventCity}</td>
      <td className={cn(TD, 'hidden whitespace-nowrap xl:table-cell')}>
        {requestBudgetLabel(request)}
      </td>
      <td className={cn(TD, 'whitespace-nowrap text-muted-foreground')}>
        {formatTimeAgo(request.createdAt, now)}
      </td>
      <td className={TD}>
        {flag ? (
          <span
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold whitespace-nowrap',
              flag.kind === 'expiring'
                ? 'bg-red-50 text-destructive'
                : 'bg-warning-muted text-warning',
            )}
          >
            <span aria-hidden className="size-1.5 rounded-full bg-current" />
            {flag.label}
          </span>
        ) : (
          <RequestStatusBadge request={request} side="provider" className="whitespace-nowrap" />
        )}
      </td>
      <td className={cn(TD, 'text-right')}>
        {request.status === 'pending' && (
          <Button asChild size="sm" className="relative z-10 rounded-lg font-bold">
            <Link to={`${detailPath(request.id)}/devis`} aria-label={`Faire un devis à ${name}`}>
              <FilePlus2 aria-hidden />
              Faire un devis
            </Link>
          </Button>
        )}
      </td>
    </tr>
  );
}
