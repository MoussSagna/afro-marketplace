import type { Category, PlannedEvent } from '@afro/common';
import { Megaphone, Search } from 'lucide-react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { groupIcon } from '@/features/search/lib/searchDraft';
import { OPENED_FROM_PAGE } from '../../lib/eventDisplay';
import { eventSearchUrl } from '../../lib/eventSearch';
import { publishNeedUrl } from '../../lib/needDisplay';

/** « À trouver » (« Mon événement ») : pour chaque prestation qui manque, chercher dans les fiches ou publier un besoin. */
export function ToFindSection({
  event,
  groups,
  canPublish,
}: {
  event: PlannedEvent;
  groups: readonly Category[];
  /** Faux pour un événement passé : seulement « Chercher ». */
  canPublish: boolean;
}) {
  if (groups.length === 0) return null;
  return (
    <section aria-labelledby="to-find-title">
      <h2 id="to-find-title" className="mb-2.5 px-0.5 font-sans text-lg font-extrabold">
        À trouver
      </h2>
      <div className="overflow-hidden rounded-[20px] bg-card shadow-card">
        <ul className="divide-y">
          {groups.map((group) => {
            const Icon = groupIcon(group.slug);
            return (
              <li key={group.id} className="flex flex-col gap-3 p-4">
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden
                    className="flex size-10 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-dashed border-title-accent text-title-accent"
                  >
                    <Icon className="size-[18px]" />
                  </span>
                  <b className="text-[15px]">{group.name}</b>
                </div>
                <div className="flex gap-2">
                  <Button
                    asChild
                    variant="outline"
                    className="h-11 rounded-full font-bold has-[>svg]:px-3.5"
                  >
                    <Link
                      to={eventSearchUrl(event, group.slug)}
                      aria-label={`Chercher : ${group.name}`}
                    >
                      <Search aria-hidden />
                      Chercher
                    </Link>
                  </Button>
                  {canPublish && (
                    <Button
                      asChild
                      className="h-11 min-w-0 flex-1 rounded-full font-bold has-[>svg]:px-3"
                    >
                      <Link
                        to={publishNeedUrl(event.id, group.slug)}
                        state={OPENED_FROM_PAGE}
                        aria-label={`Publier un besoin : ${group.name}`}
                      >
                        <Megaphone aria-hidden />
                        Publier un besoin
                      </Link>
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
        {canPublish && (
          <p className="border-t px-4 py-3.5 text-sm text-muted-foreground">
            <b className="text-foreground">Chercher</b> : tu choisis dans les fiches.{' '}
            <b className="text-foreground">Publier</b> : les prestataires viennent à toi.
          </p>
        )}
      </div>
    </section>
  );
}
