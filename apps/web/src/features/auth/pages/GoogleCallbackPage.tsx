import { ApiError, accountTypeSchema, useCompleteGoogleSignIn } from '@afro/common';
import { Loader2 } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router';
import { usePageMeta } from '@/hooks/usePageMeta';
import { AuthHeading, FormAlert } from '../components/AuthHeading';
import { useAuthLink, useCompleteSignIn } from '../lib/useCompleteSignIn';

/**
 * /connexion/google (S12) : la page où Google renvoie la personne. L'adresse porte un code
 * (`?code=…`), échangé contre une session ; puis, comme après toute connexion, la page demandée
 * (`?retour=`) ou l'accueil de l'espace. Si la personne a annulé chez Google, `?error=…`.
 * V2-1a : `?type=` (client | provider), choisi sur la page d'inscription, sert si le compte est nouveau.
 */
export function GoogleCallbackPage() {
  usePageMeta('Connexion avec Google');
  const [searchParams] = useSearchParams();
  const code = searchParams.get('code');
  const accountType = accountTypeSchema.safeParse(searchParams.get('type')).data;
  const complete = useCompleteGoogleSignIn();
  const completeSignIn = useCompleteSignIn();
  const authLink = useAuthLink();
  // Un code ne sert qu'une fois : en développement, React lance les effets deux fois.
  const sent = useRef(false);

  useEffect(() => {
    if (!code || sent.current) return;
    sent.current = true;
    complete.mutate({ code, accountType }, { onSuccess: completeSignIn });
  }, [code, accountType, complete, completeSignIn]);

  const failed = !code || complete.isError;
  if (!failed) {
    return (
      <p role="status" className="flex items-center gap-3 text-lg text-muted-foreground">
        <Loader2 className="size-5 animate-spin" aria-hidden /> Connexion avec Google…
      </p>
    );
  }
  return (
    <>
      <AuthHeading title="Connexion avec Google">La connexion n’a pas abouti.</AuthHeading>
      <FormAlert>
        {complete.error instanceof ApiError
          ? complete.error.message
          : 'La connexion avec Google a été annulée ou a échoué. Réessayez, ou utilisez votre e-mail.'}
      </FormAlert>
      <Link
        to={authLink('/connexion')}
        className="rounded-sm font-semibold text-primary outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring"
      >
        Revenir à la connexion
      </Link>
    </>
  );
}
