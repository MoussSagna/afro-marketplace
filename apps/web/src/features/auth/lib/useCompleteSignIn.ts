import type { Session } from '@afro/common';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate, useSearchParams } from 'react-router';
import { safeRedirect } from '@/lib/safeRedirect';
import { defaultSpaceFor, SPACE_HOME, useSessionStore } from '@/stores/session';

/**
 * Ce qu'on fait après TOUTE connexion réussie (compte de démo, email + mot de passe, inscription,
 * nouveau mot de passe) : vider le cache, ranger la session, puis aller à la page demandée
 * (`?retour=`, vérifiée par `safeRedirect`) ou, à défaut, à l'accueil de l'espace du compte.
 */
export function useCompleteSignIn() {
  const startSession = useStartSession();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  return (session: Session) => {
    startSession(session);
    const fallback = SPACE_HOME[defaultSpaceFor(session.user.roles)];
    navigate(safeRedirect(searchParams.get('retour'), fallback), { replace: true });
  };
}

/**
 * Ouvrir la session, sans changer de page. Utilisé par `useCompleteSignIn` et par la modal de connexion.
 *
 * - Par défaut : vider le cache (les données appartenaient peut-être à un autre compte), puis ranger la session.
 * - `stayOnPage` (modal) : la personne reste sur la page affichée. Vider le cache laisserait cette page sans
 *   données ; et un visiteur n'a en cache que des données publiques. On range la session, puis on fait
 *   recharger les données en arrière-plan (cœurs, contenus liés au compte), sans écran de chargement.
 */
export function useStartSession({ stayOnPage = false }: { stayOnPage?: boolean } = {}) {
  const signIn = useSessionStore((state) => state.signIn);
  const queryClient = useQueryClient();
  return (session: Session) => {
    if (stayOnPage) {
      signIn(session);
      void queryClient.invalidateQueries();
      return;
    }
    queryClient.clear();
    signIn(session);
  };
}

/** Garde le `?retour=` d'une page d'authentification à l'autre (connexion ↔ inscription…). */
export function useAuthLink() {
  const [searchParams] = useSearchParams();
  const retour = searchParams.get('retour');
  return (path: string) => (retour ? `${path}?retour=${encodeURIComponent(retour)}` : path);
}
