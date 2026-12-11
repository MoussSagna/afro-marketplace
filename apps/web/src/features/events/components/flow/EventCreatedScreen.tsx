import { categoryGroups, type Category, type PlannedEvent } from '@afro/common';
import { Check, ChevronRight } from 'lucide-react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { groupIcon } from '@/features/search/lib/searchDraft';
import { eventSearchUrl } from '../../lib/eventSearch';

/**
 * « Ton événement est prêt ! » : les prestations choisies, chacune mène à la recherche « pour cet événement »
 * (`eventSearchUrl` : famille, ville, date, et un bouton « Ajouter » par carte, en push : le retour revient
 * ici) ; puis « Voir mon événement », qui remplace cet écran dans l'historique.
 */
export function EventCreatedScreen({
  event,
  categories,
  isPhone,
}: {
  event: PlannedEvent;
  categories: Category[] | undefined;
  isPhone: boolean;
}) {
  const groups = categoryGroups(categories ?? []).filter((g) => event.desiredGroups.includes(g.id));
  const seeEvent = (
    <Button
      asChild
      variant="default"
      size="lg"
      className="h-[54px] rounded-2xl text-[17px] font-extrabold"
    >
      {/* `replace` : l'écran de succès sort de l'historique, le retour depuis « Mon événement » mène à la
          liste (et non au parcours de création). */}
      <Link to={`/evenements/${event.id}`} replace>
        Voir mon événement
      </Link>
    </Button>
  );
  return (
    <section
      aria-labelledby="created-title"
      className={cn(
        isPhone
          ? 'fixed inset-0 z-40 flex flex-col bg-background'
          : 'mx-auto flex w-full max-w-[680px] flex-col py-6',
      )}
    >
      <div
        className={cn(
          isPhone && 'flex-1 overflow-y-auto px-5 pt-[max(2.5rem,env(safe-area-inset-top))] pb-6',
        )}
      >
        <div className="text-center">
          <span
            aria-hidden
            className="mx-auto flex size-24 animate-in items-center justify-center rounded-full bg-warning-muted text-cta duration-500 zoom-in-50 motion-reduce:animate-none"
          >
            <Check className="size-12" strokeWidth={2.2} />
          </span>
          <h1
            id="created-title"
            className="mt-5 font-sans text-[26px] leading-tight font-extrabold sm:text-[32px]"
          >
            Ton événement est prêt !
          </h1>
          <p className="mt-2 text-[15px] text-muted-foreground">
            « {event.name} » est créé. Prochaine étape : trouver tes prestataires.
          </p>
        </div>
        {groups.length > 0 && (
          <div className="mt-6 overflow-hidden rounded-[20px] bg-card shadow-card">
            <h2 className="px-4 pt-3.5 pb-1 font-sans text-[13px] font-extrabold tracking-[0.06em] text-muted-foreground uppercase">
              Prestataires à trouver
            </h2>
            <ul>
              {groups.map((group) => {
                const Icon = groupIcon(group.slug);
                return (
                  <li key={group.id} className="border-t border-border">
                    <Link
                      to={eventSearchUrl(event, group.slug)}
                      className="flex min-h-14 items-center gap-3 px-4 py-3 hover:bg-muted"
                    >
                      <span
                        aria-hidden
                        className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-muted text-primary"
                      >
                        <Icon className="size-5" />
                      </span>
                      <b className="flex-1 text-[15px]">{group.name}</b>
                      <span className="text-sm font-extrabold text-primary">Voir</span>
                      <ChevronRight className="size-[18px] text-primary" aria-hidden />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        {!isPhone && <div className="mt-8 flex justify-end">{seeEvent}</div>}
      </div>
      {isPhone && (
        <div className="flex shrink-0 border-t bg-background px-5 pt-3 pb-[max(1.75rem,env(safe-area-inset-bottom))] [&>*]:flex-1">
          {seeEvent}
        </div>
      )}
    </section>
  );
}
