import { LockKeyhole } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link, Outlet, useLocation } from 'react-router';
import { useAuthModalStore } from '@/stores/authModal';
import { Button } from '@/components/ui/button';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useSessionStore } from '@/stores/session';

/**
 * Les phrases des pages qui montrent « Connecte-toi » au lieu de rediriger : les mêmes que l'app
 * (`messages.signIn`, `events.signIn` de `@afro/common/i18n`, vérifié par le test). Écrites ici pour ne pas
 * embarquer toutes les traductions de l'app dans le site, comme les libellés des onglets.
 */
export const SIGN_IN_REASONS = {
  messages: 'Connecte-toi pour discuter avec les prestataires.',
  events: 'Connecte-toi pour planifier tes événements.',
} as const;

interface SignInRequiredProps {
  /** Le titre de la page (« Messages »), affiché en haut comme sur la vraie page. */
  title: string;
  /** Pourquoi se connecter, en une phrase. */
  reason: string;
  /** La page à montrer une fois connecté. Absent : la route enfant (`<Outlet />`), pour s'en servir dans le routeur. */
  children?: ReactNode;
}

/**
 * Une « garde » de page, comme `SignInRequired` de l'app mobile : si personne n'est connecté, on montre un
 * bloc « Connecte-toi » à la place du contenu, sans changer d'adresse (la barre d'onglets du bas garde le bon
 * onglet actif). « Se connecter » et « Créer un compte » ramènent ensuite sur cette page (`?retour=`).
 * Utilisée pour Événements et Messages ; les autres pages protégées redirigent vers la connexion (`RequireAuth`).
 * Comme `RequireAuth`, c'est du confort d'affichage : le vrai contrôle se fait côté serveur.
 */
export function SignInRequired({ title, reason, children }: SignInRequiredProps) {
  const user = useSessionStore((state) => state.user);
  if (user) return children ?? <Outlet />;
  return <SignInPrompt title={title} reason={reason} />;
}

function SignInPrompt({ title, reason }: Pick<SignInRequiredProps, 'title' | 'reason'>) {
  const location = useLocation();
  usePageMeta(title);
  const retour = encodeURIComponent(location.pathname + location.search);
  const openAuthModal = useAuthModalStore((state) => state.openAuthModal);

  return (
    <section aria-labelledby="sign-in-required-title" className="flex flex-col gap-6">
      <h1
        id="sign-in-required-title"
        className="font-display text-[28px] font-semibold sm:text-4xl lg:text-[40px]"
      >
        {title}
      </h1>
      <div
        data-testid="sign-in-required"
        className="mx-auto flex w-full max-w-md flex-col items-center gap-3 py-10 text-center sm:py-16"
      >
        <span className="mb-2 flex size-20 items-center justify-center rounded-full bg-secondary">
          <LockKeyhole className="size-9 text-primary" aria-hidden />
        </span>
        <h2 className="font-display text-2xl font-semibold">Connecte-toi</h2>
        <p className="text-muted-foreground">{reason}</p>
        <div className="mt-3 flex w-full flex-col gap-3">
          {/* La même modal que l'icône Profil (ordinateur) et l'onglet « Connexion » (téléphone). */}
          <Button asChild size="lg" className="h-12 rounded-full">
            <Link
              to={`/connexion?retour=${retour}`}
              onClick={(event) => {
                event.preventDefault();
                openAuthModal({ tab: 'sign-in', returnFocusTo: event.currentTarget });
              }}
            >
              Se connecter
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="h-12 rounded-full">
            <Link
              to={`/inscription?retour=${retour}`}
              onClick={(event) => {
                event.preventDefault();
                openAuthModal({ tab: 'sign-up', returnFocusTo: event.currentTarget });
              }}
            >
              Créer un compte
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
