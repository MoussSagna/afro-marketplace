import { signUpFormSchema, type SignUpFormValues } from '@afro/common';
import { zodResolver } from '@hookform/resolvers/zod';
import { LockKeyhole, Mail, UserRound } from 'lucide-react';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Link, useSearchParams } from 'react-router';
import { Form, FormField } from '@/components/ui/form';
import { usePageMeta } from '@/hooks/usePageMeta';
import { AccountTypeChoice, accountTypeFromParam } from '../components/AccountTypeChoice';
import {
  AUTH_LINK,
  AcceptTermsField,
  ApiErrorAlert,
  AuthSubmitButton,
  AuthTextField,
} from '../components/AuthFormParts';
import { AuthHeading, OrDivider } from '../components/AuthHeading';
import { PasswordRules } from '../components/PasswordRules';
import { SocialButtons } from '../components/SocialButtons';
import { VerifyEmailCode } from '../components/VerifyEmailCode';
import { useAuthLink, useCompleteSignIn } from '../lib/useCompleteSignIn';
import { useSignUpSubmit } from '../lib/useSignUpSubmit';

/**
 * Inscription (nouvelle page, même authentification simulée que la connexion) :
 * 1. prénom, email, mot de passe, conditions → `useSignUp` « envoie » un code ;
 * 2. le code à 6 chiffres (toujours `123456` en démo) → `useVerifyOtp` crée le compte et ouvre la session.
 * Puis, comme à la connexion : la page demandée (`?retour=`) ou l'espace du compte.
 * V2-1a : on choisit d'abord son type de compte (client ou prestataire, `?type=prestataire` le préremplit) ;
 * le bouton Google transmet ce choix, pour un compte Google créé ici.
 */
export function SignUpPage() {
  usePageMeta('Créer un compte');
  const completeSignIn = useCompleteSignIn();
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
  return pendingEmail ? (
    <VerifyEmailCode
      email={pendingEmail}
      onChangeEmail={() => setPendingEmail(null)}
      onSignedIn={completeSignIn}
    />
  ) : (
    <SignUpStep onCodeSent={setPendingEmail} />
  );
}

function SignUpStep({ onCodeSent }: { onCodeSent(email: string): void }) {
  const completeSignIn = useCompleteSignIn();
  const authLink = useAuthLink();
  const [searchParams] = useSearchParams();
  const form = useForm<SignUpFormValues>({
    resolver: zodResolver(signUpFormSchema),
    defaultValues: {
      accountType: accountTypeFromParam(searchParams.get('type')),
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      acceptTerms: false,
    },
  });
  const password = useWatch({ control: form.control, name: 'password' });
  const accountType = useWatch({ control: form.control, name: 'accountType' }) ?? 'client';
  const { signUp, onSubmit, serverError } = useSignUpSubmit(form, {
    onCodeSent,
    onSignedIn: completeSignIn,
  });

  return (
    <>
      <AuthHeading title="Créer un compte">
        {accountType === 'provider'
          ? 'Gratuit, en moins d’une minute. Créez ensuite votre profil de prestataire.'
          : 'Gratuit, en moins d’une minute. Trouvez ensuite les talents de vos événements.'}
      </AuthHeading>

      <ApiErrorAlert
        error={serverError}
        fallback="L’inscription a échoué. Réessaie dans un instant."
      />

      <Form {...form}>
        <form
          onSubmit={onSubmit}
          noValidate
          aria-label="Créer un compte"
          className="flex w-full flex-col gap-6"
        >
          <FormField
            control={form.control}
            name="accountType"
            render={({ field }) => (
              <AccountTypeChoice value={field.value ?? 'client'} onChange={field.onChange} />
            )}
          />
          <div className="grid gap-6 sm:grid-cols-2 sm:gap-4">
            <AuthTextField
              control={form.control}
              name="firstName"
              label="Prénom"
              icon={UserRound}
              autoComplete="given-name"
              placeholder="Votre prénom"
            />
            <AuthTextField
              control={form.control}
              name="lastName"
              label="Nom"
              icon={UserRound}
              autoComplete="family-name"
              placeholder="Votre nom"
            />
          </div>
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
            autoComplete="new-password"
            placeholder="Choisissez un mot de passe"
          >
            <PasswordRules value={password} />
          </AuthTextField>
          <AcceptTermsField control={form.control} name="acceptTerms" />
          <AuthSubmitButton pending={signUp.isPending} pendingLabel="Création…">
            Créer mon compte
          </AuthSubmitButton>
        </form>
      </Form>

      <OrDivider />
      <SocialButtons accountType={accountType} />

      <p className="text-center text-[17px]">
        Déjà un compte ?{' '}
        <Link to={authLink('/connexion')} className={AUTH_LINK}>
          Se connecter
        </Link>
      </p>
    </>
  );
}
