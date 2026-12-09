import { useCulturalOrigins, type ProviderSearchFilters } from '@afro/common';
import { BadgeCheck, ChevronDown, RotateCcw, Star } from 'lucide-react';
import { useId, useState, type FocusEvent, type FormEvent, type ReactNode } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { ratingLabel } from '../lib/activeFilters';
import { BudgetRangeFilter } from './BudgetRangeFilter';

interface SearchFiltersProps {
  filters: ProviderSearchFilters;
  onChange: (changes: Partial<ProviderSearchFilters>) => void;
  onReset: () => void;
  /** Titre « Filtres » + « Réinitialiser » (colonne de gauche). Dans le panneau mobile, c'est le panneau qui les affiche. */
  showHeader?: boolean;
  className?: string;
}

/** Origines visibles avant « Voir plus ». */
const VISIBLE_ORIGINS = 6;

/**
 * Une section repliable du panneau : le titre est un bouton pleine largeur, avec une flèche à droite
 * qui pivote quand la section est ouverte (`aria-expanded` pour les lecteurs d'écran).
 * `active` : la section contient un filtre en cours, elle s'ouvre d'office (on ne cache pas un filtre actif).
 */
export function FilterSection({
  title,
  active = false,
  children,
}: {
  title: string;
  active?: boolean;
  children: ReactNode;
}) {
  const id = useId();
  const [open, setOpen] = useState(active);
  // Un filtre de la section devient actif ailleurs (puce rapide, adresse) : on l'ouvre.
  // (Ajustement pendant le rendu, comme le conseille React, plutôt qu'un useEffect.)
  const [wasActive, setWasActive] = useState(active);
  if (active !== wasActive) {
    setWasActive(active);
    if (active) setOpen(true);
  }
  return (
    <div className="border-t border-border/70 pt-3 first:border-t-0 first:pt-0">
      <h3 className="font-sans text-base font-bold text-foreground">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={`${id}-content`}
          onClick={() => setOpen((value) => !value)}
          className="flex min-h-11 w-full items-center justify-between gap-2 rounded-md text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
        >
          <span className="flex items-center gap-2">
            {title}
            {active && (
              <>
                <span className="size-2 rounded-full bg-primary" aria-hidden />
                <span className="sr-only">(filtre actif)</span>
              </>
            )}
          </span>
          <ChevronDown
            className={cn('size-5 shrink-0 transition-transform', open && 'rotate-180')}
            aria-hidden
          />
        </button>
      </h3>
      <div
        id={`${id}-content`}
        role="group"
        aria-label={title}
        hidden={!open}
        className="grid gap-3 pt-2 pb-2"
      >
        {open && children}
      </div>
    </div>
  );
}

const checkboxClass =
  'size-5 shrink-0 cursor-pointer rounded accent-cta outline-none focus-visible:ring-[3px] focus-visible:ring-ring';

/**
 * Note minimale : une ligne de 5 étoiles. La Ne étoile = « N étoiles et plus » ;
 * recliquer sur l'étoile choisie revient à « Toutes les notes ».
 */
export function RatingStars({
  value,
  onChange,
}: {
  value: number | undefined;
  onChange: (value: number | undefined) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <div role="group" aria-label="Note minimale" className="flex">
        {[1, 2, 3, 4, 5].map((stars) => {
          const filled = value !== undefined && stars <= value;
          return (
            <button
              key={stars}
              type="button"
              aria-label={ratingLabel(stars)}
              aria-pressed={value === stars}
              onClick={() => onChange(value === stars ? undefined : stars)}
              className="grid size-10 place-items-center rounded-full outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring"
            >
              <Star
                aria-hidden
                className={cn('size-7 text-ochre', filled ? 'fill-ochre' : 'fill-transparent')}
                strokeWidth={1.5}
              />
            </button>
          );
        })}
      </div>
      <span className="text-sm font-semibold text-muted-foreground" aria-live="polite">
        {value === undefined ? 'Toutes les notes' : ratingLabel(value)}
      </span>
    </div>
  );
}

/**
 * Le panneau de filtres (P2). Il ne garde AUCUN état de recherche : il lit les filtres
 * reçus (venant de l'adresse) et signale les changements avec `onChange`.
 * La prestation, la ville et la date sont dans la barre du haut (`ResultsSearchBar`).
 *
 * Chaque section se replie ; celles qui ont un filtre actif sont ouvertes d'office.
 * Les cases et les choix s'appliquent tout de suite ; le curseur de budget quand on lâche la poignée ;
 * le nombre d'invités quand on quitte le champ ou qu'on appuie sur Entrée.
 */
export function SearchFilters({
  filters,
  onChange,
  onReset,
  showHeader = true,
  className,
}: SearchFiltersProps) {
  const id = useId();
  const origins = useCulturalOrigins();
  const [showAllOrigins, setShowAllOrigins] = useState(false);

  const allOrigins = origins.data ?? [];
  // Repliée, la liste garde quand même les origines cochées (on ne cache jamais un filtre actif).
  const shownOrigins = showAllOrigins
    ? allOrigins
    : allOrigins.filter(
        (origin, index) =>
          index < VISIBLE_ORIGINS || (filters.origins?.includes(origin.slug) ?? false),
      );
  const hiddenCount = allOrigins.length - shownOrigins.length;

  function toggleOrigin(slug: string, checked: boolean) {
    const current = filters.origins ?? [];
    const next = checked ? [...current, slug] : current.filter((s) => s !== slug);
    onChange({ origins: next.length ? next : undefined });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = String(new FormData(event.currentTarget).get('invites') ?? '');
    const number = Number(value);
    const guests =
      value.trim() === '' || !Number.isFinite(number) || number <= 0
        ? undefined
        : Math.round(number);
    if (guests !== filters.guests) onChange({ guests });
  }

  const submitOnBlur = (event: FocusEvent<HTMLInputElement>) =>
    event.currentTarget.form?.requestSubmit();

  return (
    <form
      onSubmit={handleSubmit}
      className={cn('flex flex-col gap-3', className)}
      aria-label="Filtres"
    >
      {showHeader && (
        <div className="mb-1 flex items-center justify-between gap-3">
          <h2 className="font-sans text-xl font-bold text-foreground">Filtres</h2>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 text-sm font-medium text-foreground outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring"
          >
            <RotateCcw className="size-4" aria-hidden />
            Réinitialiser
          </button>
        </div>
      )}

      <FilterSection
        title="Budget"
        active={filters.budgetMin !== undefined || filters.budgetMax !== undefined}
      >
        <BudgetRangeFilter filters={filters} onChange={onChange} />
      </FilterSection>

      <FilterSection title="Invités" active={filters.guests !== undefined}>
        <div className="grid gap-1.5">
          <Label htmlFor={`${id}-guests`} className="text-xs font-medium text-muted-foreground">
            Nombre d’invités
          </Label>
          <Input
            key={`guests-${filters.guests ?? ''}`}
            id={`${id}-guests`}
            name="invites"
            type="number"
            min={1}
            inputMode="numeric"
            placeholder="Nombre"
            className="h-10 rounded-[0.625rem] bg-card"
            defaultValue={filters.guests ?? ''}
            onBlur={submitOnBlur}
          />
        </div>
      </FilterSection>

      <FilterSection title="Origine culturelle" active={!!filters.origins?.length}>
        <ul id={`${id}-origins`} className="grid gap-2.5">
          {shownOrigins.map((origin) => (
            <li key={origin.id}>
              <label className="flex cursor-pointer items-center gap-3 text-[0.9375rem]">
                <input
                  type="checkbox"
                  className={checkboxClass}
                  checked={filters.origins?.includes(origin.slug) ?? false}
                  onChange={(event) => toggleOrigin(origin.slug, event.target.checked)}
                />
                {origin.name}
              </label>
            </li>
          ))}
        </ul>
        {(hiddenCount > 0 || showAllOrigins) && (
          <button
            type="button"
            aria-expanded={showAllOrigins}
            aria-controls={`${id}-origins`}
            onClick={() => setShowAllOrigins((open) => !open)}
            className="inline-flex w-fit items-center gap-1 rounded-sm text-sm font-semibold text-primary underline underline-offset-4 outline-none hover:text-primary-hover focus-visible:ring-[3px] focus-visible:ring-ring"
          >
            {showAllOrigins ? 'Voir moins' : `Voir plus (${hiddenCount})`}
            <ChevronDown
              className={cn('size-4 transition-transform', showAllOrigins && 'rotate-180')}
              aria-hidden
            />
          </button>
        )}
      </FilterSection>

      <FilterSection
        title="Note et confiance"
        active={filters.minRating !== undefined || !!filters.verifiedOnly}
      >
        <RatingStars value={filters.minRating} onChange={(minRating) => onChange({ minRating })} />
        <label className="flex cursor-pointer items-center gap-3 text-[0.9375rem]">
          <input
            type="checkbox"
            className={checkboxClass}
            checked={filters.verifiedOnly ?? false}
            onChange={(event) => onChange({ verifiedOnly: event.target.checked || undefined })}
          />
          <span className="flex-1">Pros vérifiés uniquement</span>
          <BadgeCheck className="size-5 fill-title-accent text-card" aria-hidden />
        </label>
      </FilterSection>

      {/* Bouton invisible : permet d'appliquer le nombre d'invités avec la touche Entrée. */}
      <button type="submit" hidden />
    </form>
  );
}
