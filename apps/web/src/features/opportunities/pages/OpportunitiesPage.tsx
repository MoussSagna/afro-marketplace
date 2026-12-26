import {
  OPPORTUNITY_SORT_LABELS,
  OPPORTUNITY_SORT_ORDER,
  sortOpportunities,
  useCategories,
  useMyProposals,
  useMyProviderProfile,
  useOpportunities,
  type Opportunity,
  type OpportunitySort,
} from '@afro/common';
import { Megaphone, Send, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { EmptyState } from '@/components/EmptyState';
import { PhoneSectionHeader } from '@/components/layout/PhoneSectionHeader';
import { Button } from '@/components/ui/button';
import { NativeSelect } from '@/components/ui/native-select';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useIsPhone } from '@/hooks/useIsPhone';
import { usePageMeta } from '@/hooks/usePageMeta';
import { cn } from '@/lib/utils';
import { OpportunityCard } from '../components/OpportunityCard';

const MINE = 'mes-propositions';
const TAB =
  'h-11 flex-none rounded-full border-0 bg-card px-4 text-[15px] font-extrabold text-foreground shadow-[inset_0_0_0_1.5px_var(--color-border)] data-[state=active]:bg-sidebar data-[state=active]:text-sidebar-foreground data-[state=active]:shadow-none';

/**
 * « Opportunités » (`/pro/opportunites`, « Publier un besoin » côté prestataire) : les besoins des clients qui le
 * concernent (sa catégorie, sa zone, ses dates libres), et les propositions qu'il a envoyées.
 */
export function OpportunitiesPage() {
  usePageMeta('Opportunités');
  const opportunities = useOpportunities();
  const proposals = useMyProposals();
  const [params, setParams] = useSearchParams();
  const tab = params.get('onglet') === MINE ? MINE : 'pour-moi';
  const [sort, setSort] = useState<OpportunitySort>('recent');
  const isPhone = useIsPhone();
  const forMe = opportunities.data?.filter((o) => !o.myProposal) ?? [];

  return (
    <section aria-labelledby="opportunities-title" className="flex flex-col gap-5">
      {isPhone && <PhoneSectionHeader title="Opportunités" backTo="/pro" backLabel="Retour" />}
      <header className={cn(isPhone && 'sr-only')}>
        <h1
          id="opportunities-title"
          className="font-display text-[28px] font-bold tracking-tight sm:text-[32px]"
        >
          Opportunités
        </h1>
        <p className="text-muted-foreground">
          Des clients cherchent un prestataire comme toi. Propose-toi, c’est gratuit.
        </p>
      </header>

      <Tabs
        value={tab}
        onValueChange={(value) =>
          setParams(value === MINE ? { onglet: MINE } : {}, { replace: true })
        }
        className="gap-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <TabsList className="h-auto gap-2 bg-transparent p-0">
            <TabsTrigger value="pour-moi" className={TAB}>
              Pour moi{forMe.length > 0 && ` (${forMe.length})`}
            </TabsTrigger>
            <TabsTrigger value={MINE} className={TAB}>
              Mes propositions{!!proposals.data?.length && ` (${proposals.data.length})`}
            </TabsTrigger>
          </TabsList>
          {tab !== MINE && forMe.length > 1 && (
            <NativeSelect
              aria-label="Trier les besoins"
              value={sort}
              onChange={(e) => setSort(e.target.value as OpportunitySort)}
              className="h-11 rounded-full pr-9 pl-4 text-[15px] font-bold"
            >
              {OPPORTUNITY_SORT_ORDER.map((id) => (
                <option key={id} value={id}>
                  {OPPORTUNITY_SORT_LABELS[id]}
                </option>
              ))}
            </NativeSelect>
          )}
        </div>

        <TabsContent value="pour-moi" className="flex flex-col gap-4">
          <MatchingNote />
          <CardList
            query={opportunities}
            items={sortOpportunities(forMe, sort)}
            empty={
              <EmptyState
                icon={Megaphone}
                title="Rien pour l’instant"
                description="Dès qu’un client publie un besoin qui te correspond, il apparaît ici."
              />
            }
          />
        </TabsContent>
        <TabsContent value={MINE}>
          <CardList
            query={proposals}
            items={proposals.data ?? []}
            empty={
              <EmptyState
                icon={Send}
                title="Pas encore de proposition"
                description="Réponds à un besoin : ta proposition et sa réponse seront ici."
              />
            }
          />
        </TabsContent>
      </Tabs>
    </section>
  );
}

function CardList({
  query,
  items,
  empty,
}: {
  query: { isPending: boolean; isError: boolean };
  items: readonly Opportunity[];
  empty: React.ReactNode;
}) {
  if (query.isPending) {
    return <Skeleton className="h-52 rounded-[20px]" role="status" aria-label="Chargement" />;
  }
  if (query.isError) {
    return (
      <p role="alert" className="rounded-xl bg-red-50 p-4 text-destructive">
        Impossible de charger les besoins. Réessaie dans un instant.
      </p>
    );
  }
  if (items.length === 0) return empty;
  return (
    <ul className="flex flex-col gap-3.5">
      {items.map((opportunity) => (
        <li key={opportunity.id}>
          <OpportunityCard opportunity={opportunity} />
        </li>
      ))}
    </ul>
  );
}

/** Pourquoi ces besoins-là : ses catégories, sa zone, ses dates. Profil pas en ligne : il ne voit rien. */
function MatchingNote() {
  const profile = useMyProviderProfile().data?.profile;
  const categories = useCategories().data ?? [];
  if (!profile) return null;
  if (profile.status !== 'published') {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-warning-muted p-4 text-[15px]">
        <p>Ton profil doit être en ligne pour voir les besoins des clients.</p>
        <Button asChild variant="outline" className="h-11 rounded-full px-5 font-bold">
          <Link to="/pro/profil">Voir mon profil</Link>
        </Button>
      </div>
    );
  }
  const names = categories.filter((c) => profile.categoryIds.includes(c.id)).map((c) => c.name);
  return (
    <p className="flex gap-3 rounded-2xl bg-muted p-4 text-[14.5px] text-muted-foreground">
      <SlidersHorizontal className="mt-0.5 size-4 shrink-0" aria-hidden />
      <span>
        On te montre les besoins <b className="text-foreground">{names.join(', ')}</b>, à moins de{' '}
        <b className="text-foreground">{profile.travelRadiusKm} km</b> de {profile.city}, aux dates
        où tu es libre. Ça se règle dans{' '}
        <Link to="/pro/profil" className="font-bold text-primary underline underline-offset-2">
          ton profil
        </Link>{' '}
        et{' '}
        <Link to="/pro/agenda" className="font-bold text-primary underline underline-offset-2">
          ton agenda
        </Link>
        .
      </span>
    </p>
  );
}
