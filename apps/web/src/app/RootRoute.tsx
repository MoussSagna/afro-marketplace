import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Outlet, useLocation, useNavigationType } from 'react-router';
import { TeamWarningDialog } from '@/components/TeamWarningDialog';
import { Toaster } from '@/components/Toaster';
import { TutorialSlot } from '@/features/tutorial/components/TutorialSlot';
import { useAuthModalStore } from '@/stores/authModal';

/**
 * La route racine : affiche la page, et remet le défilement en haut quand on change de page.
 *
 * - Nouveau **chemin** (clic sur un lien, redirection après connexion…) : la page s'ouvre en haut.
 *   Changer seulement un filtre (`?onglet=`, `?page=`…) garde la position.
 * - « Retour » / « suivant » (navigation POP) : rien à faire, le navigateur restaure la position.
 * - Premier chargement : rien non plus. (Le `ScrollRestoration` de React Router remontait la page
 *   ~400 ms après le chargement : si on avait déjà défilé, on était ramené en haut.)
 */
export function RootRoute() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const previous = useRef(pathname);

  useEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    if (navigationType !== 'POP') window.scrollTo(0, 0);
  }, [pathname, navigationType]);

  return (
    <>
      <Outlet />
      {/* Les toasts (« Événement supprimé… Annuler ») : une seule zone pour toute l'application. */}
      <Toaster />
      {/* La modal « Se connecter ou s'inscrire » : une seule pour tout le site (`useAuthModalStore`). */}
      <AuthModalSlot />
      {/* Un avertissement de l'équipe pas encore lu (A3 bis) : affiché sur n'importe quelle page. */}
      <TeamWarningDialog />
      {/* Le tutoriel de bienvenue d'un compte neuf, ou « Revoir le tutoriel » (« Mon compte »). */}
      <TutorialSlot />
    </>
  );
}

const AuthModal = lazy(() =>
  import('@/features/auth/components/AuthModal').then((module) => ({ default: module.AuthModal })),
);

/**
 * La modal de connexion n'est téléchargée qu'à sa première ouverture (le code des formulaires n'alourdit pas
 * le premier chargement du site). Ensuite elle reste montée, pour jouer son animation de fermeture.
 */
function AuthModalSlot() {
  const open = useAuthModalStore((state) => state.open);
  const [used, setUsed] = useState(open);
  // Première ouverture : on monte la modal (mise à jour pendant le rendu, motif recommandé par React).
  if (open && !used) setUsed(true);
  return used ? (
    <Suspense fallback={null}>
      <AuthModal />
    </Suspense>
  ) : null;
}
