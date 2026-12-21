import type { Location } from '@afro/common';
import { useId } from 'react';
import { travelLabel, useTravelZone } from '../lib/useTravelZone';

interface TravelZoneToggleProps {
  /** La ville cherchée : la case n'apparaît qu'avec une ville. */
  city: string;
  value: Location | undefined;
  onChange: (travelTo: Location | undefined) => void;
}

/**
 * Zone de déplacement : « Se déplace jusqu'à Paris ». Cochée, la recherche garde aussi les prestataires
 * d'ailleurs dont le rayon de déplacement couvre la ville (on va chercher son centre avec l'API Géo).
 * Partagée par la colonne de filtres (ordinateur) et le panneau du bas (téléphone).
 */
export function TravelZoneToggle({ city, value, onChange }: TravelZoneToggleProps) {
  const id = useId();
  const zone = useTravelZone();

  async function toggle(checked: boolean) {
    if (!checked) {
      zone.clearError();
      onChange(undefined);
      return;
    }
    const center = await zone.locate(city);
    if (center) onChange(center);
  }

  return (
    <div className="grid gap-1.5">
      <label className="flex cursor-pointer items-center gap-3 text-[0.9375rem]">
        <input
          type="checkbox"
          className="size-5 shrink-0 cursor-pointer rounded accent-cta outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
          checked={!!value}
          disabled={zone.pending}
          aria-describedby={`${id}-hint`}
          onChange={(event) => void toggle(event.target.checked)}
        />
        {travelLabel(city)}
      </label>
      <p id={`${id}-hint`} className="text-sm text-muted-foreground">
        Ajoute les prestataires d’ailleurs qui viennent jusqu’à {city}, selon leur rayon de
        déplacement.
      </p>
      {zone.error && (
        <p role="alert" className="text-sm font-semibold text-destructive">
          {zone.error}
        </p>
      )}
    </div>
  );
}
