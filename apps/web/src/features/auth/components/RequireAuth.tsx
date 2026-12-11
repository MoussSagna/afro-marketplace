import { Navigate, Outlet, useLocation } from 'react-router';
import { ForbiddenPage } from '@/app/ForbiddenPage';
import { useSessionStore } from '@/stores/session';
import {
  areaRedirect,
  canEnterAdmin,
  clientSideRedirect,
  visitorOnlyRedirect,
  type Area,
} from '../lib/areaAccess';

interface RequireAuthProps {
  /** La partie du site réservée à un type de compte (V2-1a), en plus d'être connecté. */
  area?: Area;
}

/**
 * Une « garde » de routes : elle se place au-dessus d'un groupe de pages
 * dans le routeur et décide si on peut les voir.
 *
 * - Pas connecté → page de connexion, avec l'adresse demandée dans `?retour=`
 *   pour y revenir juste après.
 * - `area="client"` et compte prestataire → son tableau de bord (/pro).
 * - `area="provider"` et compte client → son espace client.
 * - `area="admin"` sans accès admin → page « Accès refusé ».
 *
 * Attention : c'est du confort d'affichage, pas de la sécurité. Le vrai contrôle des droits se fait
 * côté serveur (handlers MSW et Supabase refusent avec une 403, voir rules/accountType.ts).
 */
export function RequireAuth({ area }: RequireAuthProps) {
  const user = useSessionStore((state) => state.user);
  const location = useLocation();

  if (!user) {
    const retour = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/connexion?retour=${retour}`} replace />;
  }
  if (area === 'admin') return canEnterAdmin(user) ? <Outlet /> : <ForbiddenPage />;
  const redirect = area && areaRedirect(area, user);
  return redirect ? <Navigate to={redirect} replace /> : <Outlet />;
}

/** Pages publiques du côté client (accueil, recherche, favoris…) : un prestataire connecté va sur /pro. */
export function ClientSideOnly() {
  const user = useSessionStore((state) => state.user);
  const redirect = clientSideRedirect(user);
  return redirect ? <Navigate to={redirect} replace /> : <Outlet />;
}

/** Pages pour les visiteurs (« Devenir prestataire ») : un compte connecté retourne dans son espace. */
export function VisitorOnly() {
  const user = useSessionStore((state) => state.user);
  const redirect = visitorOnlyRedirect(user);
  return redirect ? <Navigate to={redirect} replace /> : <Outlet />;
}
