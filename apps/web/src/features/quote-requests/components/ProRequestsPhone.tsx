import {
  EVENT_TYPE_LABELS,
  PROVIDER_REQUEST_EMPTY_LABELS,
  PROVIDER_REQUEST_TAB_LABELS,
  PROVIDER_REQUEST_TABS,
  REQUEST_DATE_FILTER_LABELS,
  REQUEST_SORT_LABELS,
  pendingRequestFlag,
  requestBudgetLabel,
  type ProviderRequestTab,
  type QuoteRequestSummary,
  type RequestDateFilter,
  type RequestSort,
} from '@afro/common';
import {
  ChevronRight,
  Clock,
  FilePlus2,
  MessageCircle,
  Search,
  SearchX,
  SlidersHorizontal,
} from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { useTabBarCollapse } from '@/components/layout/useTabBarCollapse';
import { Button } from '@/components/ui/button';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
} from '@/components/ui/drawer';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FromProposalBadge } from '@/features/opportunities/components/FromProposalBadge';
import { formatDayShortWithYear } from '@/lib/dates';
import { cn } from '@/lib/utils';
import { eventPhoto } from '../lib/eventPhotos';
import { SPACE_PATHS } from '../lib/spacePaths';
import { RequestStatusBadge } from './RequestStatusBadge';

const PATHS = SPACE_PATHS.provider;

export interface ProRequestsPhoneProps {
  byTab: Record<ProviderRequestTab, QuoteRequestSummary[]>;
  current: ProviderRequestTab;
  onTabChange: (tab: ProviderRequestTab) => void;
  visible: QuoteRequestSummary[];
  query: string;
  onQueryChange: (query: string) => void;
  dateFilter: RequestDateFilter;
  sort: RequestSort;
  defaultSort: RequestSort;
  /** Applique les choix du panneau « Filtrer et trier ». */
  onApply: (dateFilter: RequestDateFilter, sort: RequestSort) => void;
  /** Le nombre de demandes de l'onglet avec ce filtre de date (pour « Voir N demandes »). */
  countWith: (dateFilter: RequestDateFilter) => number;
  filtering: boolean;
  onReset: () => void;
  now: Date;
  /** L'astuce sous la liste « À traiter ». */
  tip: ReactNode;
}

/** La hauteur de la ligne de recherche (champ de 44 px + 12 px d'écart + 12 px de marge haute). */
const SEARCH_ROW = 68;

/**
 * « Demandes reçues » sur téléphone (sprint T2, 16/12/2026, maquette `maquette-espace-pro/telephone-demandes/`) :
 * pas de titre visible, un en-tête collé en haut (recherche, bouton des filtres, pastilles des onglets) qui se
 * réduit quand on descend (la recherche devient une icône) et revient quand on remonte ; des cartes avec
 * « Faire un devis » et « Message » ; la date et le tri dans un panneau du bas.
 */
export function ProRequestsPhone(props: ProRequestsPhoneProps) {
  const { byTab, current, onTabChange, visible, query, onQueryChange, filtering } = props;
  const { collapsed: scrolledDown, expand } = useTabBarCollapse(current);
  const scrolled = useScrolled();
  const searchRef = useRef<HTMLInputElement>(null);
  // Toucher l'icône de recherche rouvre le champ, puis le focus y va (au rendu suivant).
  const focusPending = useRef(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  // Une recherche en cours garde le champ ouvert.
  const collapsed = scrolledDown && query.trim() === '';
  const filtersActive = props.dateFilter !== 'all' || props.sort !== props.defaultSort;

  useEffect(() => {
    if (focusPending.current && !collapsed) {
      focusPending.current = false;
      searchRef.current?.focus();
    }
  }, [collapsed]);

  const filterButton = (size: 'lg' | 'sm') => (
    <button
      type="button"
      onClick={() => setSheetOpen(true)}
      aria-label={filtersActive ? 'Filtrer et trier (filtres actifs)' : 'Filtrer et trier'}
      className={cn(
        'relative flex shrink-0 items-center justify-center bg-card shadow-[inset_0_0_0_1.5px_var(--color-border)] outline-none focus-visible:ring-[3px] focus-visible:ring-ring',
        size === 'lg' ? 'h-11 w-12 rounded-xl' : 'size-10 rounded-full',
      )}
    >
      <SlidersHorizontal className="size-5" aria-hidden />
      {filtersActive && (
        <span aria-hidden className="absolute top-2 right-2 size-2 rounded-full bg-cta" />
      )}
    </button>
  );

  return (
    <Tabs value={current} onValueChange={(value) => onTabChange(value as ProviderRequestTab)}>
      <div
        data-testid="requests-phone-header"
        data-collapsed={collapsed || undefined}
        style={{ top: collapsed ? -SEARCH_ROW + 8 : 0 }}
        className={cn(
          // Réduit, l'en-tête garde sa hauteur (sinon la page change de longueur et le défilement « rebondit ») :
          // il remonte juste de la hauteur de la recherche, qui passe au-dessus de l'écran.
          'sticky z-20 -mx-4 -mt-6 px-4 pt-3 pb-3 transition-[top,background-color,box-shadow] duration-200 motion-reduce:transition-none',
          scrolled ? 'bg-background shadow-[0_6px_18px_rgb(43_26_18/0.1)]' : 'bg-background',
        )}
      >
        <div className="mb-3 flex gap-2" inert={collapsed} aria-hidden={collapsed || undefined}>
          <div className="relative flex-1">
            <Search
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Client, ville, type…"
              aria-label="Chercher une demande"
              className="h-11 rounded-xl bg-card pl-10"
            />
          </div>
          {filterButton('lg')}
        </div>
        <div className="flex items-center gap-2">
          <div
            className={cn(
              'min-w-0 flex-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
              // Déplié, les pastilles vont jusqu'au bord de l'écran ; réduit, elles s'arrêtent avant les icônes.
              !collapsed && '-mr-4 pr-4',
            )}
          >
            <TabsList className="h-auto w-max gap-1.5 bg-transparent p-0">
              {PROVIDER_REQUEST_TABS.map((tab) => (
                <TabsTrigger
                  key={tab}
                  value={tab}
                  className="h-9 flex-none gap-1.5 rounded-full border-0 bg-card px-3.5 text-[13.5px] font-extrabold text-foreground shadow-[inset_0_0_0_1.5px_var(--color-border)] data-[state=active]:bg-sidebar data-[state=active]:text-sidebar-foreground data-[state=active]:shadow-none"
                >
                  {PROVIDER_REQUEST_TAB_LABELS[tab]}
                  {byTab[tab].length > 0 && (
                    <span
                      className={cn(
                        'min-w-5 rounded-full px-1.5 text-[11px] leading-[18px] font-black',
                        tab === 'toHandle'
                          ? 'bg-accent text-accent-foreground'
                          : 'bg-muted text-muted-foreground',
                      )}
                    >
                      {byTab[tab].length}
                    </span>
                  )}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
          {collapsed && (
            <>
              <button
                type="button"
                aria-label="Chercher une demande"
                onClick={() => {
                  focusPending.current = true;
                  expand();
                }}
                className="flex size-10 shrink-0 items-center justify-center rounded-full bg-card shadow-[inset_0_0_0_1.5px_var(--color-border)] outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
              >
                <Search className="size-5" aria-hidden />
              </button>
              {filterButton('sm')}
            </>
          )}
        </div>
      </div>

      {PROVIDER_REQUEST_TABS.map((tab) => (
        <TabsContent key={tab} value={tab} className="flex flex-col gap-3">
          {visible.length > 0 && (
            <p className="px-0.5 text-[13px] font-bold text-muted-foreground">
              {visible.length} demande{visible.length > 1 ? 's' : ''} ·{' '}
              {REQUEST_SORT_LABELS[props.sort].toLowerCase()}
            </p>
          )}
          {visible.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed bg-card/60 px-6 py-12 text-center">
              <SearchX className="size-8 text-muted-foreground" aria-hidden />
              <p className="text-muted-foreground">
                {filtering
                  ? 'Aucune demande ne correspond à ta recherche.'
                  : PROVIDER_REQUEST_EMPTY_LABELS[tab]}
              </p>
              {filtering && (
                <Button variant="outline" className="rounded-full" onClick={props.onReset}>
                  Effacer la recherche
                </Button>
              )}
            </div>
          ) : (
            <ul className="flex flex-col gap-2.5">
              {visible.map((summary) => (
                <li key={summary.request.id}>
                  <PhoneRequestCard summary={summary} now={props.now} />
                </li>
              ))}
            </ul>
          )}
          {tab === 'toHandle' && props.tip}
        </TabsContent>
      ))}

      <FiltersDrawer
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        dateFilter={props.dateFilter}
        sort={props.sort}
        defaultSort={props.defaultSort}
        countWith={props.countWith}
        onApply={props.onApply}
      />
    </Tabs>
  );
}

/** Vrai dès que la page a défilé : l'en-tête prend alors son ombre. */
function useScrolled() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return scrolled;
}

/** Une demande : photo, « type · client », « date · ville · invités », étiquette, budget, et les 2 actions. */
function PhoneRequestCard({ summary, now }: { summary: QuoteRequestSummary; now: Date }) {
  const { request, client, conversationId } = summary;
  const name = `${client.firstName} ${client.lastNameInitial}`;
  const photo = eventPhoto(request.eventType);
  const flag = pendingRequestFlag(request, now);
  const budget = requestBudgetLabel(request);
  const meta = [
    formatDayShortWithYear(request.eventDate),
    request.eventCity,
    request.guestCount ? `${request.guestCount} invités` : null,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <article className="relative rounded-[20px] border border-[#f1e5d8] bg-card p-3.5 shadow-card">
      <div className="flex items-center gap-3">
        <span className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-[14px] bg-secondary text-[22px] font-black text-primary">
          {photo ? (
            <img src={photo} alt="" loading="lazy" className="size-full object-cover" />
          ) : (
            <span aria-hidden>{client.firstName.charAt(0)}</span>
          )}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-sans text-[15.5px] font-black">
            <Link
              to={`${PATHS.requests}/${request.id}`}
              className="rounded outline-none after:absolute after:inset-0 after:rounded-[20px] focus-visible:ring-[3px] focus-visible:ring-ring"
            >
              {EVENT_TYPE_LABELS[request.eventType]} · {name}
            </Link>
          </h2>
          <p className="mt-0.5 text-[12.5px] text-muted-foreground">{meta}</p>
        </div>
        <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden />
      </div>
      <FromProposalBadge requestId={request.id} className="mt-2.5" />
      <div className="mt-2.5 flex items-center justify-between gap-3">
        {flag ? (
          <span
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-extrabold whitespace-nowrap',
              flag.kind === 'expiring'
                ? 'bg-red-50 text-destructive'
                : 'bg-warning-muted text-warning',
            )}
          >
            {flag.kind === 'expiring' ? (
              <Clock className="size-3.5" aria-hidden />
            ) : (
              <span aria-hidden className="size-1.5 rounded-full bg-cta" />
            )}
            {flag.label}
          </span>
        ) : (
          <RequestStatusBadge request={request} side="provider" />
        )}
        <span className="text-right text-[13.5px] font-black">
          {budget === 'Non précisé' ? 'Budget non précisé' : budget}
        </span>
      </div>
      {request.status === 'pending' && (
        <div className="relative z-10 mt-3 flex gap-2">
          <Button asChild className="h-10 flex-1 rounded-xl font-extrabold">
            <Link
              to={`${PATHS.requests}/${request.id}/devis`}
              aria-label={`Faire un devis à ${name}`}
            >
              <FilePlus2 aria-hidden />
              Faire un devis
            </Link>
          </Button>
          <Button
            asChild
            variant="secondary"
            className="h-10 flex-1 rounded-xl bg-muted font-extrabold"
          >
            <Link to={`${PATHS.messages}/${conversationId}`} aria-label={`Écrire à ${name}`}>
              <MessageCircle aria-hidden />
              Message
            </Link>
          </Button>
        </div>
      )}
    </article>
  );
}

/** Le panneau du bas « Filtrer et trier » : les choix ne s'appliquent qu'avec « Voir N demandes ». */
function FiltersDrawer({
  open,
  onOpenChange,
  dateFilter,
  sort,
  defaultSort,
  countWith,
  onApply,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dateFilter: RequestDateFilter;
  sort: RequestSort;
  defaultSort: RequestSort;
  countWith: (dateFilter: RequestDateFilter) => number;
  onApply: (dateFilter: RequestDateFilter, sort: RequestSort) => void;
}) {
  const [draftDate, setDraftDate] = useState(dateFilter);
  const [draftSort, setDraftSort] = useState(sort);
  // À chaque ouverture, le panneau repart des choix en cours.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setDraftDate(dateFilter);
      setDraftSort(sort);
    }
  }
  const count = countWith(draftDate);

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="h-auto max-h-[92dvh]">
        <div className="overflow-y-auto px-5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          <div className="flex items-center justify-between">
            <DrawerTitle className="font-sans text-[19px] font-black">Filtrer et trier</DrawerTitle>
            <button
              type="button"
              onClick={() => {
                setDraftDate('all');
                setDraftSort(defaultSort);
              }}
              className="rounded text-sm font-extrabold text-primary outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
            >
              Réinitialiser
            </button>
          </div>
          <DrawerDescription className="sr-only">
            Choisis la date de l’événement et l’ordre des demandes.
          </DrawerDescription>
          <RadioGroup
            legend="Date de l’événement"
            options={REQUEST_DATE_FILTER_LABELS}
            value={draftDate}
            onChange={setDraftDate}
          />
          <RadioGroup
            legend="Trier par"
            options={REQUEST_SORT_LABELS}
            value={draftSort}
            onChange={setDraftSort}
          />
          <DrawerClose asChild>
            <Button
              className="mt-5 h-12 w-full rounded-xl text-[15.5px] font-black"
              onClick={() => onApply(draftDate, draftSort)}
            >
              Voir {count} demande{count > 1 ? 's' : ''}
            </Button>
          </DrawerClose>
        </div>
      </DrawerContent>
    </Drawer>
  );
}

function RadioGroup<T extends string>({
  legend,
  options,
  value,
  onChange,
}: {
  legend: string;
  options: Record<T, string>;
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="mt-4">
      <legend className="mb-2 text-[13px] font-extrabold tracking-wider text-muted-foreground uppercase">
        {legend}
      </legend>
      <div className="flex flex-col gap-1.5">
        {(Object.entries(options) as [T, string][]).map(([key, label]) => (
          <label
            key={key}
            className={cn(
              'flex cursor-pointer items-center justify-between rounded-[14px] bg-card px-3.5 py-3 text-[15px] font-bold has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring',
              value === key
                ? 'shadow-[inset_0_0_0_2px_var(--color-primary)]'
                : 'shadow-[inset_0_0_0_1.5px_var(--color-border)]',
            )}
          >
            {label}
            <input
              type="radio"
              name={legend}
              value={key}
              checked={value === key}
              onChange={() => onChange(key)}
              className="size-5 accent-primary"
            />
          </label>
        ))}
      </div>
    </fieldset>
  );
}
