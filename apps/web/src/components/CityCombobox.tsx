import { COMMUNE_SEARCH_MIN_LENGTH, useCommuneSearch, type Commune } from '@afro/common';
import { Loader2, MapPin } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { Popover, PopoverAnchor, PopoverContent } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

export interface CityComboboxProps {
  /** Le texte du champ (ce que la personne a tapé, ou la ville choisie). */
  value: string;
  onValueChange(value: string): void;
  /** Appelé quand on choisit une commune dans la liste (pour remplir aussi le code postal, par ex.). */
  onCommuneSelect?(commune: Commune): void;
  /** Nom accessible du champ (lu par les lecteurs d'écran), ex. « Ville ». */
  label: string;
  name?: string;
  placeholder?: string;
  /** Classes du champ texte (pour reprendre le style du formulaire qui l'accueille). */
  inputClassName?: string;
  /** Icône posée à gauche dans le champ (ex. `<MapPin />` déjà positionnée). */
  icon?: ReactNode;
  'aria-invalid'?: boolean | 'true';
  'aria-describedby'?: string;
}

/**
 * Un champ « Ville » avec les communes de France proposées pendant la frappe (API Géo, 300 ms
 * après la dernière lettre). Le texte reste libre : choisir dans la liste est une aide, pas une
 * obligation.
 *
 * Construction (motif « Combobox » de shadcn) : `Command` (cmdk) gère le clavier (flèches, Entrée)
 * et `Popover` (Radix) affiche la liste sous le champ, par-dessus le reste de la page.
 */
export function CityCombobox({
  value,
  onValueChange,
  onCommuneSelect,
  label,
  name,
  placeholder = 'Ex. Paris',
  inputClassName,
  icon,
  ...aria
}: CityComboboxProps) {
  const [open, setOpen] = useState(false);
  const { communes, isSearching, isError } = useCommuneSearch(value);
  const typedEnough = value.trim().length >= COMMUNE_SEARCH_MIN_LENGTH;

  function pick(commune: Commune) {
    onValueChange(commune.nom);
    onCommuneSelect?.(commune);
    setOpen(false);
  }

  return (
    // shouldFilter={false} : c'est l'API qui filtre, cmdk ne fait que la navigation au clavier.
    <Command shouldFilter={false} label={label} loop className="bg-transparent">
      <Popover open={open && typedEnough}>
        <PopoverAnchor asChild>
          <div className="relative">
            {icon}
            <CommandInput
              name={name}
              value={value}
              onValueChange={(text) => {
                onValueChange(text);
                setOpen(true);
              }}
              onFocus={() => setOpen(true)}
              onBlur={() => setOpen(false)}
              onKeyDown={(event) => {
                if (event.key === 'Escape') setOpen(false);
              }}
              placeholder={placeholder}
              autoComplete="off"
              maxLength={80}
              className={cn(
                'border-input flex h-9 w-full min-w-0 rounded-md border bg-card px-3 py-1 text-base shadow-xs outline-none transition-[color,box-shadow] placeholder:text-muted-foreground md:text-sm',
                'focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]',
                'aria-invalid:border-destructive aria-invalid:ring-destructive/20',
                inputClassName,
              )}
              {...aria}
            />
            {isSearching && typedEnough && (
              <Loader2
                className="absolute top-1/2 right-3 size-4 -translate-y-1/2 animate-spin text-muted-foreground"
                aria-hidden
              />
            )}
          </div>
        </PopoverAnchor>
        <PopoverContent
          align="start"
          className="w-(--radix-popover-trigger-width) min-w-64 p-0"
          // Le focus reste dans le champ : on continue de taper pendant que la liste s'affiche.
          onOpenAutoFocus={(event) => event.preventDefault()}
          // Cliquer une ville ne doit pas faire perdre le focus (sinon la liste se ferme avant le clic).
          onMouseDown={(event) => event.preventDefault()}
        >
          <CommandList label="Communes proposées">
            {isError ? (
              <p className="px-3 py-4 text-sm text-muted-foreground">
                Suggestions indisponibles pour l’instant : tape simplement ta ville.
              </p>
            ) : (
              !isSearching && (
                <CommandEmpty>
                  Aucune commune trouvée. Tu peux garder ce que tu as tapé.
                </CommandEmpty>
              )
            )}
            {communes.length > 0 && (
              <CommandGroup>
                {communes.map((commune) => (
                  <CommandItem
                    key={commune.code}
                    value={commune.code}
                    onSelect={() => pick(commune)}
                  >
                    <MapPin className="text-muted-foreground" aria-hidden />
                    <span className="font-semibold">{commune.nom}</span>
                    <span className="ml-auto text-xs text-muted-foreground">
                      {departmentHint(commune)}
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </CommandList>
        </PopoverContent>
      </Popover>
    </Command>
  );
}

/** « Seine-Saint-Denis (93) » : de quoi distinguer les deux Saint-Denis. */
function departmentHint(commune: Commune) {
  if (commune.departement) return `${commune.departement.nom} (${commune.departement.code})`;
  return commune.codeDepartement ?? '';
}
