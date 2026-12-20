import { signInInputSchema, useSignIn, type SignInInput } from '@afro/common';
import { zodResolver } from '@hookform/resolvers/zod';
import { LockKeyhole, Mail } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router';
import { Form } from '@/components/ui/form';
import { usePageMeta } from '@/hooks/usePageMeta';
import {
  AUTH_LINK,
  ApiErrorAlert,
  AuthSubmitButton,
  AuthTextField,
} from '../components/AuthFormParts';
import { AuthHeading, OrDivider } from '../components/AuthHeading';
import { DemoAccounts } from '../components/DemoAccounts';
import { SocialButtons } from '../components/SocialButtons';
import { useAuthLink, useCompleteSignIn } from '../lib/useCompleteSignIn';

/**
 * Connexion (P8), dans le gabarit `AuthLayout` (photo à gauche, formulaire à droite).
 *
 * - email + mot de passe → `useSignIn` (les comptes de démo ont le mot de passe `Wenzee2026`) ;
 * - Google → page Google, puis retour sur `/connexion/google` (S12) ; Apple → « bientôt disponible » ;
 * - les comptes de démo en un clic, sous le formulaire.
 * Après la connexion : la page demandée (`?retour=`) ou l'accueil de l'espace du compte.
 */
export function LoginPage() {
  usePageMeta('Connexion');
  const signInMutation = useSignIn();
  const completeSignIn = useCompleteSignIn();
  const authLink = useAuthLink();
  const form = useForm<SignInInput>({
    resolver: zodResolver(signInInputSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = form.handleSubmit((values) =>
    signInMutation.mutate(values, { onSuccess: completeSignIn }),
  );

  return (
    <>
      <AuthHeading title="Bon retour sur Wenzee">
        Connectez-vous à votre compte pour continuer.
      </AuthHeading>

      <ApiErrorAlert
        error={signInMutation.error}
        fallback="La connexion a échoué. Réessaie dans un instant."
      />

      <Form {...form}>
        <form
          onSubmit={onSubmit}
          noValidate
          aria-label="Se connecter avec un e-mail"
          className="flex w-full flex-col gap-6"
        >
          <AuthTextField
            control={form.control}
            name="email"
            label="Adresse e-mail"
            icon={Mail}
            type="email"
            autoComplete="email"
            placeholder="votre@email.com"
          />
          <AuthTextField
            control={form.control}
            name="password"
            label="Mot de passe"
            icon={LockKeyhole}
            password
            autoComplete="current-password"
            placeholder="Votre mot de passe"
          />
          <Link
            to={authLink('/mot-de-passe-oublie')}
            className="-mt-2 self-end rounded-sm font-semibold text-primary outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring"
          >
            Mot de passe oublié ?
          </Link>
          <AuthSubmitButton pending={signInMutation.isPending} pendingLabel="Connexion…">
            Se connecter
          </AuthSubmitButton>
        </form>
      </Form>

      <OrDivider />
      <SocialButtons />

      <p className="text-center text-[17px]">
        Pas encore de compte ?{' '}
        <Link to={authLink('/inscription')} className={AUTH_LINK}>
          Créer un compte
        </Link>
      </p>

      <DemoAccounts />
    </>
  );
}
