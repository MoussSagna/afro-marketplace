import {
  EVENT_FILTER_LABELS,
  EVENT_FILTERS,
  eventListView,
  useEvents,
  type EventFilter,
  type PlannedEvent,
} from '@afro/common';
import { CalendarCheck, Plus, Search, SearchX, Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Link, useSearchParams } from 'react-router';
import { MOBILE_HEADER_BUTTON_CLASS } from '@/components/layout/MobilePageHeader';
import { useTabRootHeader } from '@/components/layout/useTabRootHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useIsPhone } from '@/hooks/useIsPhone';
import { usePageMeta } from '@/hooks/usePageMeta';
import { cn } from '@/lib/utils';
import { DeleteEventDialog } from '../components/DeleteEventDialog';
import { EventCard } from '../components/EventCard';
import { todayInParis } from '../lib/eventDisplay';
import { EVENT_FILTER_PARAM, filterFromParam } from '../lib/eventFilterParam';

const NEW_EVENT_URL = '/evenements/nouveau';
const EASE = [0.22, 1, 0.36, 1] as const;

/** Le « + » rond de l'en-tête du téléphone (dans la page et dans la barre révélée au défilement). */
const createRoundLink = (
  <Link
    to={NEW_EVENT_URL}
    aria-label="Créer un événement"
    className={cn(MOBILE_HEADER_BUTTON_CLASS, 'bg-cta text-cta-foreground hover:bg-cta-hover')}
  >
    <Plus className="size-5" strokeWidth={2.2} aria-hidden />
  </Link>
);

/**
 * « Mes événements » : la page ouverte par « Événements » dans la barre d'onglets (planificateur).
 * Maquettes « 0. Mes événements » (téléphone) et « 5. Mes événements (ordinateur) ».
 *
 * - En-tête : téléphone, le titre puis une loupe et « + » ; la loupe déplie la recherche sous le titre avec
 *   les animations de Messages (et devient une croix) ; ordinateur, la recherche toujours visible et
 *   « Créer un événement ».
 * - Puces Tous / À venir / En cours / Passés (avec leur nombre, recherche comprise). Le filtre est dans
 *   l'adresse (`?filtre=`) : il survit au retour depuis le détail.
 * - Recherche sans accents ni majuscules, sur le nom et la ville.
 * - Ordre : en cours, à venir (le plus proche d'abord), passés (le plus récent d'abord). Voir `eventListView` (@afro/common).
 */
export function EventsPage() {
  const events = useEvents();
  usePageMeta('Mes événements');
  const [params, setParams] = useSearchParams();
  const filter = filterFromParam(params.get(EVENT_FILTER_PARAM));
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const isPhone = useIsPhone();
  // « Réduire les animations » : le champ apparaît d'un coup, sans glisser.
  const reduceMotion = useReducedMotion() ?? false;
  const [deleting, setDeleting] = useState<PlannedEvent | null>(null);
  const [today] = useState(todayInParis);
  const ids = useId();
  const searchId = `${ids}-search`;
  const tabId = (id: EventFilter) => `${ids}-tab-${id}`;

  const hasEvents = events.isSuccess && events.data.length > 0;
  const view = useMemo(
    () => eventListView(events.data ?? [], { filter, query, today }),
    [events.data, filter, query, today],
  );

  // Téléphone : la barre « Mes événements » apparaît quand le grand titre sort de l'écran, avec le « + ».
  const { header, titleRef } = useTabRootHeader({
    title: 'Mes événements',
    actions: createRoundLink,
  });

  function selectFilter(next: EventFilter) {
    setParams(
      (current) => {
        if (next === 'tous') current.delete(EVENT_FILTER_PARAM);
        else current.set(EVENT_FILTER_PARAM, next);
        return current;
      },
      { replace: true },
    );
  }

  /** Flèches, Début et Fin dans les puces (motif « onglets » de l'ARIA) : la puce suivante est choisie. */
  function onTabsKeyDown(keyEvent: KeyboardEvent<HTMLDivElement>) {
    const index = EVENT_FILTERS.indexOf(filter);
    const last = EVENT_FILTERS.length - 1;
    const nextIndex = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }[keyEvent.key];
    if (nextIndex === undefined) return;
    keyEvent.preventDefault();
    const next = EVENT_FILTERS[nextIndex]!;
    selectFilter(next);
    document.getElementById(tabId(next))?.focus();
  }

  function toggleSearch() {
    if (searchOpen) {
      // Fermer la recherche l'efface : rien de caché ne filtre la liste.
      setQuery('');
      setSearchOpen(false);
    } else {
      setSearchOpen(true);
      // Le champ apparaît au prochain rendu : on lui donne le focus juste après (comme Messages).
      requestAnimationFrame(() => searchRef.current?.focus());
    }
  }

  function clearSearch() {
    setQuery('');
    selectFilter('tous');
  }

  /** Le champ de recherche : dans l'en-tête sur ordinateur, déplié sous le titre sur téléphone. */
  const searchField = (className: string) => (
    <div className={cn('relative', className)}>
      <Search
        className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden
      />
      <Input
        ref={searchRef}
        id={searchId}
        type="search"
        aria-label="Rechercher un événement"
        placeholder="Rechercher un événement…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="h-11 rounded-full bg-card pr-10 pl-10 text-[15px]"
      />
      {query && (
        <button
          type="button"
          aria-label="Effacer"
          onClick={() => setQuery('')}
          className="absolute top-1/2 right-1.5 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring"
        >
          <X className="size-4" aria-hidden />
        </button>
      )}
    </div>
  );

  return (
    <section aria-labelledby="events-title" className="flex flex-col gap-4 md:gap-6">
      {header}
      <header className="flex items-center gap-2 md:gap-4">
        <div className="min-w-0 flex-1">
          <h1
            ref={titleRef}
            id="events-title"
            className="text-[26px] leading-tight font-bold md:text-4xl"
          >
            Mes événements
          </h1>
          <p className="mt-1.5 hidden text-base text-muted-foreground md:block">
            Planifiez vos événements et gérez vos prestataires.
          </p>
        </div>

        {isPhone ? (
          <>
            {hasEvents && (
              <button
                type="button"
                onClick={toggleSearch}
                aria-label={searchOpen ? 'Fermer la recherche' : 'Rechercher un événement'}
                aria-expanded={searchOpen}
                aria-controls={searchId}
                className={MOBILE_HEADER_BUTTON_CLASS}
              >
                {/* La loupe tourne et devient une croix (et inversement), comme dans Messages. */}
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={searchOpen ? 'fermer' : 'loupe'}
                    className="flex"
                    initial={reduceMotion ? false : { rotate: -90, scale: 0.6, opacity: 0 }}
                    animate={{ rotate: 0, scale: 1, opacity: 1 }}
                    exit={reduceMotion ? undefined : { rotate: 90, scale: 0.6, opacity: 0 }}
                    transition={{ duration: 0.18, ease: EASE }}
                  >
                    {searchOpen ? (
                      <X className="size-5" strokeWidth={2.4} aria-hidden />
                    ) : (
                      <Search className="size-5" strokeWidth={2.4} aria-hidden />
                    )}
                  </motion.span>
                </AnimatePresence>
              </button>
            )}
            {createRoundLink}
          </>
        ) : (
          <>
            {hasEvents && searchField('w-80 shrink-0')}
            <Button asChild variant="cta" size="lg" className="h-11 shrink-0 has-[>svg]:px-5">
              <Link to={NEW_EVENT_URL}>
                <Plus aria-hidden />
                Créer un événement
              </Link>
            </Button>
          </>
        )}
      </header>

      {/*
        Téléphone : le champ se déplie sous le titre, la hauteur s'ouvre et il glisse depuis la loupe (à droite)
        en s'élargissant ; le mouvement inverse à la fermeture. Les mêmes animations que Messages.
      */}
      <AnimatePresence initial={false}>
        {isPhone && hasEvents && searchOpen && (
          <motion.div
            key="recherche"
            className="-mx-1 -mt-4 overflow-hidden px-1"
            initial={reduceMotion ? false : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={reduceMotion ? undefined : { height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: EASE }}
          >
            <motion.div
              // Marges de 4 px : le contour de focus (3 px) dépasse du champ ; sans elles, la boîte qui se déplie
              // (overflow-hidden, pour animer la hauteur) le couperait.
              className="origin-right py-1"
              initial={reduceMotion ? false : { scaleX: 0.25, x: 24 }}
              animate={{ scaleX: 1, x: 0 }}
              exit={reduceMotion ? undefined : { scaleX: 0.25, x: 24 }}
              transition={{ duration: 0.28, ease: EASE }}
            >
              {searchField('w-full')}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {events.isPending && (
        <div
          role="status"
          aria-label="Chargement"
          className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
        >
          <Skeleton className="h-[138px] rounded-2xl md:h-[300px]" />
          <Skeleton className="h-[138px] rounded-2xl md:h-[300px]" />
        </div>
      )}
      {events.isError && (
        <p role="alert" className="rounded-xl bg-red-50 p-4 text-destructive">
          Impossible de charger vos événements.
        </p>
      )}
      {events.isSuccess && events.data.length === 0 && (
        <div className="flex flex-col items-center gap-3 rounded-2xl border bg-card px-6 py-12 text-center shadow-card sm:py-16">
          <div
            aria-hidden
            className="relative mb-2 flex size-36 items-center justify-center rounded-full bg-muted sm:size-44"
          >
            <CalendarCheck className="size-16 text-title-accent sm:size-20" strokeWidth={1.3} />
            <Sparkles className="absolute top-2 right-3 size-7 text-ochre" strokeWidth={1.6} />
          </div>
          <h2 className="text-[22px] font-bold sm:text-[26px]">Aucun événement pour le moment</h2>
          <p className="max-w-md text-muted-foreground">
            Créez votre premier événement et commencez à ajouter des prestataires.
          </p>
          <Button asChild variant="cta" size="lg" className="mt-2 h-11 has-[>svg]:px-5">
            <Link to={NEW_EVENT_URL}>
              <Plus aria-hidden />
              Créer mon événement
            </Link>
          </Button>
        </div>
      )}

      {hasEvents && (
        <>
          <div
            role="tablist"
            aria-label="Filtrer par période"
            onKeyDown={onTabsKeyDown}
            className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]"
          >
            {EVENT_FILTERS.map((id) => {
              const selected = id === filter;
              return (
                <button
                  key={id}
                  id={tabId(id)}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={`${ids}-panel`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => selectFilter(id)}
                  className={cn(
                    'inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border px-4 text-[14.5px] font-semibold whitespace-nowrap outline-none focus-visible:ring-[3px] focus-visible:ring-ring',
                    selected
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'bg-card text-foreground hover:bg-muted',
                  )}
                >
                  {EVENT_FILTER_LABELS[id]}
                  <span
                    className={cn(
                      'tabular-nums',
                      selected ? 'text-primary-foreground/80' : 'text-muted-foreground',
                    )}
                  >
                    ({view.counts[id]})
                  </span>
                </button>
              );
            })}
          </div>

          <div id={`${ids}-panel`} role="tabpanel" aria-labelledby={tabId(filter)}>
            {view.events.length === 0 ? (
              <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed px-6 py-10 text-center">
                <SearchX className="mb-1 size-10 text-muted-foreground" aria-hidden />
                <h2 className="text-lg font-bold">Aucun événement trouvé</h2>
                <p className="text-muted-foreground">Essayez un autre nom ou un autre filtre.</p>
                <Button
                  variant="outline"
                  className="mt-2 h-11 rounded-full px-5"
                  onClick={clearSearch}
                >
                  Effacer la recherche
                </Button>
              </div>
            ) : (
              <ul
                aria-label="Mes événements"
                className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
              >
                {view.events.map((summary) => (
                  <li key={summary.event.id}>
                    <EventCard
                      summary={summary}
                      today={today}
                      onDelete={() => setDeleting(summary.event)}
                    />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}

      <DeleteEventDialog event={deleting} onOpenChange={(open) => !open && setDeleting(null)} />
    </section>
  );
}
