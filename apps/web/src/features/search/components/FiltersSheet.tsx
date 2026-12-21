import {
  applyDraft,
  draftChanges,
  draftFrom,
  useCategories,
  useCulturalOrigins,
  useProviderSearch,
  type ProviderSearchFilters,
  type ProviderSort,
} from '@afro/common';
import {
  ArrowUpDown,
  BadgeCheck,
  CalendarDays,
  ChevronDown,
  CircleDollarSign,
  Globe,
  Languages,
  LayoutGrid,
  PartyPopper,
  ListChecks,
  MapPin,
  Star,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useId, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
} from '@/components/ui/drawer';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';
import {
  SHEET_DRAFT_KEYS,
  SORT_LABELS,
  sectionSummaries,
  showResultsLabel,
  type SheetDraft,
  type SheetSectionKey,
} from '../lib/filterSheet';
import { EVENT_TYPE_FILTER_OPTIONS } from '../lib/eventTypes';
import { LANGUAGE_FILTER_OPTIONS, toggleInList } from '../lib/languages';
import { suggestCities } from '../lib/searchDraft';
import { subcategoryChoice, toggleSubcategory } from '../lib/subcategories';
import { BudgetRangeFilter } from './BudgetRangeFilter';
import { DatePicker } from './guided-search/DatePicker';
import { RatingStars } from './SearchFilters';
import { TravelZoneToggle } from './TravelZoneToggle';

interface FiltersSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Les filtres de la recherche en cours (l'adresse de la page). */
  filters: ProviderSearchFilters;
  /** Le bouton du pied : applique le brouillon à la recherche. */
  onApply: (changes: Partial<ProviderSearchFilters>) => void;
  /** Page catégorie : la catégorie est imposée, pas de section Catégorie. */
  lockedCategory?: boolean;
  /** À la fermeture : rendre le focus au bouton « Filtres » qui a ouvert le panneau. */
  onCloseAutoFocus?: (event: Event) => void;
}

/**
 * Le panneau des filtres du site sur TÉLÉPHONE (moins de 768 px), comme celui de l'app :
 * il monte du bas (Drawer de shadcn/ui, sur vaul), avec une section repliable par filtre.
 *
 * Il travaille sur un BROUILLON (logique partagée avec l'app, `@afro/common`) : rien ne change
 * dans l'adresse tant qu'on ne touche pas « Afficher N prestataires ». Fermer (croix, fond, Échap,
 * glissement vers le bas) jette le brouillon ; « Effacer » vide seulement le brouillon.
 */
export function FiltersSheet({
  open,
  onOpenChange,
  filters,
  onApply,
  lockedCategory,
  onCloseAutoFocus,
}: FiltersSheetProps) {
  // Chaque ouverture repart d'un brouillon neuf (copie des filtres en cours). On ne démonte pas le
  // contenu à la fermeture : il reste visible pendant que le panneau redescend.
  const [opening, setOpening] = useState(0);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setOpening((n) => n + 1);
  }
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent onCloseAutoFocus={onCloseAutoFocus} data-testid="filters-sheet">
        <SheetBody
          key={opening}
          filters={filters}
          lockedCategory={lockedCategory}
          onApply={(changes) => {
            onApply(changes);
            onOpenChange(false);
          }}
        />
      </DrawerContent>
    </Drawer>
  );
}

const ROUND_BUTTON =
  'inline-flex size-11 items-center justify-center rounded-full outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring';

function SheetBody({
  filters,
  lockedCategory,
  onApply,
}: {
  filters: ProviderSearchFilters;
  lockedCategory?: boolean;
  onApply: (changes: Partial<ProviderSearchFilters>) => void;
}) {
  const categories = useCategories();
  const origins = useCulturalOrigins();
  const [draft, setDraft] = useState<SheetDraft>(() => draftFrom(filters, SHEET_DRAFT_KEYS));
  const change = (changes: Partial<SheetDraft>) => setDraft((d) => ({ ...d, ...changes }));
  const preview = applyDraft(filters, draft, SHEET_DRAFT_KEYS);
  // Le nombre de résultats avec le brouillon, en direct (une page d'un seul résultat suffit).
  const count = useProviderSearch({ ...preview, page: 1, pageSize: 1 });
  const summaries = sectionSummaries(draft, {
    categories: categories.data,
    origins: origins.data,
  });
  // Ouvertes d'office : les sections dont le filtre est actif à l'ouverture du panneau.
  const [initiallyOpen] = useState(
    () =>
      Object.fromEntries(
        Object.entries(summaries).map(([key, summary]) => [key, summary.active]),
      ) as Record<SheetSectionKey, boolean>,
  );
  const subcategories = subcategoryChoice(categories.data, draft, { locked: lockedCategory });
  const section = (key: SheetSectionKey) => ({
    value: summaries[key].value,
    active: summaries[key].active,
    initiallyOpen: initiallyOpen[key],
  });

  return (
    <>
      <div className="grid shrink-0 grid-cols-[2.75rem_1fr_auto] items-center gap-2 border-b border-border/70 px-3 pt-1 pb-2">
        <DrawerClose className={ROUND_BUTTON} aria-label="Fermer les filtres">
          <X className="size-5" aria-hidden />
        </DrawerClose>
        <DrawerTitle className="text-center">Filtres</DrawerTitle>
        <button
          type="button"
          onClick={() => setDraft({})}
          className="h-11 rounded-md px-2 text-sm font-semibold text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring"
        >
          Effacer
        </button>
      </div>
      <DrawerDescription className="sr-only">
        Rien ne change tant que tu ne touches pas « Afficher » en bas du panneau.
      </DrawerDescription>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain" data-vaul-no-drag>
        {!lockedCategory && (
          <SheetSection icon={LayoutGrid} label="Catégorie" {...section('category')}>
            <CategoryChoice draft={draft} change={change} />
          </SheetSection>
        )}
        {subcategories && (
          // La clé suit le groupe : changer de catégorie referme la section sur la nouvelle liste.
          <SheetSection
            key={subcategories.group.id}
            icon={ListChecks}
            label="Prestations"
            {...section('subcategories')}
          >
            <p className="mb-3 text-sm text-muted-foreground">
              {subcategories.group.name} : plusieurs choix possibles.
            </p>
            <div className="flex flex-wrap gap-2">
              {subcategories.options.map((category) => (
                <ChoiceChip
                  key={category.id}
                  selected={subcategories.selected.includes(category.slug)}
                  onClick={() =>
                    change(
                      toggleSubcategory(subcategories, category.slug, { locked: lockedCategory }),
                    )
                  }
                >
                  {category.name}
                </ChoiceChip>
              ))}
            </div>
          </SheetSection>
        )}
        <SheetSection icon={PartyPopper} label="Événement" {...section('eventTypes')}>
          <div className="flex flex-wrap gap-2">
            {EVENT_TYPE_FILTER_OPTIONS.map(({ type, name }) => (
              <ChoiceChip
                key={type}
                selected={draft.eventTypes?.includes(type) ?? false}
                onClick={() => change({ eventTypes: toggleInList(draft.eventTypes, type) })}
              >
                {name}
              </ChoiceChip>
            ))}
          </div>
        </SheetSection>
        <SheetSection icon={MapPin} label="Lieu" {...section('where')}>
          <CityChoice draft={draft} change={change} />
        </SheetSection>
        <SheetSection icon={CalendarDays} label="Date" {...section('date')}>
          <DatePicker
            value={draft.date ?? ''}
            onPick={(date) => change({ date: date === draft.date ? undefined : date })}
            months={1}
          />
          {draft.date && (
            <button
              type="button"
              onClick={() => change({ date: undefined })}
              className="mt-3 h-11 w-fit rounded-full px-4 text-sm font-semibold ring-1 ring-border outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring"
            >
              Sans date
            </button>
          )}
        </SheetSection>
        <SheetSection icon={CircleDollarSign} label="Budget" {...section('budget')}>
          <BudgetRangeFilter filters={preview} onChange={change} />
        </SheetSection>
        <SheetSection icon={Users} label="Invités" {...section('guests')}>
          <GuestsChoice draft={draft} change={change} />
        </SheetSection>
        <SheetSection icon={Star} label="Note" {...section('rating')}>
          <RatingStars value={draft.minRating} onChange={(minRating) => change({ minRating })} />
        </SheetSection>
        <SheetSection icon={ArrowUpDown} label="Trier par" {...section('sort')}>
          <SortChoice draft={draft} change={change} />
        </SheetSection>
        <SheetSection icon={Globe} label="Origines" {...section('origins')}>
          <div className="flex flex-wrap gap-2">
            {(origins.data ?? []).map((origin) => {
              const selected = draft.origins?.includes(origin.slug) ?? false;
              return (
                <ChoiceChip
                  key={origin.id}
                  selected={selected}
                  onClick={() => {
                    const current = draft.origins ?? [];
                    const next = selected
                      ? current.filter((slug) => slug !== origin.slug)
                      : [...current, origin.slug];
                    change({ origins: next.length ? next : undefined });
                  }}
                >
                  {origin.name}
                </ChoiceChip>
              );
            })}
          </div>
        </SheetSection>
        <SheetSection icon={Languages} label="Langues" {...section('languages')}>
          <div className="flex flex-wrap gap-2">
            {LANGUAGE_FILTER_OPTIONS.map((language) => (
              <ChoiceChip
                key={language.code}
                selected={draft.languages?.includes(language.code) ?? false}
                onClick={() => change({ languages: toggleInList(draft.languages, language.code) })}
              >
                {language.name}
              </ChoiceChip>
            ))}
          </div>
        </SheetSection>
        <VerifiedRow draft={draft} change={change} />
      </div>

      <div className="shrink-0 border-t border-border/70 bg-card px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <Button
          className="h-12 w-full rounded-full text-base"
          onClick={() => onApply(draftChanges(draft, SHEET_DRAFT_KEYS))}
        >
          {showResultsLabel(count.data?.total)}
        </Button>
      </div>
    </>
  );
}

/**
 * Une section repliable : l'en-tête (icône, nom, valeur résumée à droite, flèche qui pivote) est
 * un bouton pleine largeur de 56 px ; dessous, le réglage quand la section est ouverte.
 */
function SheetSection({
  icon: Icon,
  label,
  value,
  active,
  initiallyOpen,
  children,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  active: boolean;
  initiallyOpen: boolean;
  children: ReactNode;
}) {
  const id = useId();
  const [open, setOpen] = useState(initiallyOpen);
  return (
    <div className="border-b border-border/70">
      <h3>
        <button
          type="button"
          // Comme l'app : « Note, 4 étoiles et plus » pour les lecteurs d'écran.
          aria-label={`${label}, ${value}`}
          aria-expanded={open}
          aria-controls={`${id}-content`}
          onClick={() => setOpen((value) => !value)}
          className="flex min-h-14 w-full items-center gap-3 px-5 text-left outline-none hover:bg-muted/60 focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:ring-inset"
        >
          <Icon
            className={cn('size-5 shrink-0', active ? 'text-primary' : 'text-foreground')}
            strokeWidth={1.8}
            aria-hidden
          />
          <span className="shrink-0 font-bold">{label}</span>
          <span
            className={cn(
              'ml-auto min-w-0 truncate text-right text-sm',
              active ? 'font-semibold text-primary' : 'text-muted-foreground',
            )}
          >
            {value}
          </span>
          <ChevronDown
            className={cn(
              'size-5 shrink-0 transition-transform motion-reduce:transition-none',
              open && 'rotate-180',
            )}
            aria-hidden
          />
        </button>
      </h3>
      <div id={`${id}-content`} hidden={!open} className="px-5 pt-1 pb-5">
        {open && children}
      </div>
    </div>
  );
}

type ChoiceProps = { draft: SheetDraft; change: (changes: Partial<SheetDraft>) => void };

/** Une pastille à choisir (catégorie, prestation, origine, langue), 44 px de haut. */
function ChoiceChip({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        'min-h-11 rounded-full px-4 text-sm font-semibold ring-1 outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring',
        selected
          ? 'bg-foreground text-background ring-foreground'
          : 'bg-card text-foreground ring-border hover:bg-muted',
      )}
    >
      {children}
    </button>
  );
}

/** Catégorie : les catégories principales ; retoucher celle choisie la retire. */
function CategoryChoice({ draft, change }: ChoiceProps) {
  const categories = useCategories();
  const main = (categories.data ?? []).filter((category) => !category.parentId);
  return (
    <div className="flex flex-wrap gap-2">
      {main.map((category) => {
        const selected = draft.category === category.slug;
        return (
          <ChoiceChip
            key={category.id}
            selected={selected}
            // Autre catégorie : les prestations cochées de l'ancienne n'ont plus de sens.
            onClick={() =>
              change({ category: selected ? undefined : category.slug, subcategories: undefined })
            }
          >
            {category.name}
          </ChoiceChip>
        );
      })}
    </div>
  );
}

/** Lieu : un champ de ville et les villes proposées (les mêmes que « Où ? »). */
function CityChoice({ draft, change }: ChoiceProps) {
  const id = useId();
  return (
    <div className="grid gap-3">
      <label htmlFor={`${id}-city`} className="sr-only">
        Ville
      </label>
      <input
        id={`${id}-city`}
        type="text"
        value={draft.city ?? ''}
        // Autre ville : la zone de déplacement était calculée pour l'ancienne.
        onChange={(event) => change({ city: event.target.value || undefined, travelTo: undefined })}
        placeholder="Ville, département…"
        autoComplete="address-level2"
        className="h-12 rounded-xl bg-card px-4 text-base ring-1 ring-border outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
      />
      <div className="flex flex-wrap gap-2">
        {suggestCities(draft.city ?? '').map((city) => (
          <ChoiceChip
            key={city.name}
            selected={draft.city === city.name}
            onClick={() =>
              change({
                city: draft.city === city.name ? undefined : city.name,
                travelTo: undefined,
              })
            }
          >
            {city.name}
          </ChoiceChip>
        ))}
      </div>
      {draft.city && (
        <TravelZoneToggle
          city={draft.city}
          value={draft.travelTo}
          onChange={(travelTo) => change({ travelTo })}
        />
      )}
    </div>
  );
}

/** Invités : un nombre (vide = peu importe). */
function GuestsChoice({ draft, change }: ChoiceProps) {
  const id = useId();
  return (
    <div className="grid gap-1.5">
      <label htmlFor={`${id}-guests`} className="text-sm text-muted-foreground">
        Nombre d’invités
      </label>
      <input
        id={`${id}-guests`}
        type="number"
        min={1}
        inputMode="numeric"
        value={draft.guests ?? ''}
        onChange={(event) => {
          const number = Math.round(Number(event.target.value));
          change({ guests: number > 0 ? number : undefined });
        }}
        placeholder="Nombre"
        className="h-12 rounded-xl bg-card px-4 text-base ring-1 ring-border outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
      />
    </div>
  );
}

/** Tri : un seul choix. */
function SortChoice({ draft, change }: ChoiceProps) {
  const id = useId();
  return (
    <fieldset className="grid gap-2">
      <legend className="sr-only">Trier par</legend>
      {(Object.entries(SORT_LABELS) as [ProviderSort, string][]).map(([sort, label]) => {
        const checked = (draft.sort ?? 'relevance') === sort;
        return (
          <label
            key={sort}
            className={cn(
              'flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl px-4 ring-1 has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring',
              checked ? 'bg-secondary font-bold ring-cta' : 'bg-card ring-border',
            )}
          >
            <input
              type="radio"
              name={`${id}-sort`}
              checked={checked}
              onChange={() => change({ sort: sort === 'relevance' ? undefined : sort })}
              className="size-5 accent-cta outline-none"
            />
            {label}
          </label>
        );
      })}
    </fieldset>
  );
}

/** « Vérifiés uniquement » : un interrupteur, comme dans l'app. */
function VerifiedRow({ draft, change }: ChoiceProps) {
  const id = useId();
  return (
    <div className="flex min-h-[4.75rem] items-center gap-3 px-5 py-3">
      <BadgeCheck
        className={cn('size-5 shrink-0', draft.verifiedOnly ? 'text-primary' : 'text-foreground')}
        strokeWidth={1.8}
        aria-hidden
      />
      <div className="flex-1">
        <p id={`${id}-verified`} className="font-bold">
          Vérifiés uniquement
        </p>
        <p className="text-sm text-muted-foreground">Profils dont le SIRET a été contrôlé.</p>
      </div>
      <Switch
        aria-labelledby={`${id}-verified`}
        checked={draft.verifiedOnly ?? false}
        onCheckedChange={(on) => change({ verifiedOnly: on || undefined })}
        // Zone tactile de 44 px : l'interrupteur fait 28 px, on l'agrandit de 8 px tout autour.
        className="relative after:absolute after:-inset-2 after:content-['']"
      />
    </div>
  );
}
