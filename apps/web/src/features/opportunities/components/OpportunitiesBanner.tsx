import { ChevronRight, Megaphone } from 'lucide-react';
import { Link } from 'react-router';
import { OPPORTUNITIES_PATH } from '../lib/opportunityDisplay';
import { useOpenOpportunities } from '../lib/useOpenOpportunities';

/** Tableau de bord : « 2 besoins pour toi ». Sur téléphone, c'est l'entrée principale (pas d'onglet en bas). */
export function OpportunitiesBanner() {
  const count = useOpenOpportunities().length;
  if (count === 0) return null;
  return (
    <Link
      to={OPPORTUNITIES_PATH}
      className="flex items-center gap-4 rounded-[20px] bg-[linear-gradient(100deg,#3d180b,#5a2410_45%,#8a4a17)] p-4.5 text-white outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
    >
      <Megaphone className="size-6 shrink-0" aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="block text-lg leading-tight font-black">
          {count > 1 ? `${count} besoins pour toi` : 'Un besoin pour toi'}
        </span>
        <span className="mt-0.5 block text-sm">
          {count > 1 ? 'Des clients cherchent' : 'Un client cherche'} un prestataire comme toi.
        </span>
      </span>
      <ChevronRight className="size-5 shrink-0" aria-hidden />
    </Link>
  );
}
