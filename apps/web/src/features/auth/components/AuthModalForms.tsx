import {
  useSignIn,
  type Session,
  type SignInInput,
  type SignUpWithConfirmFormValues,
} from '@afro/common';
import { LockKeyhole, Mail, UserRound } from 'lucide-react';
import { useWatch, type UseFormReturn } from 'react-hook-form';
import { Link } from 'react-router';
import { Form, FormField } from '@/components/ui/form';
import { showsDemoAccounts } from '@/lib/demoAccounts';
import { useSignUpSubmit } from '../lib/useSignUpSubmit';
import { AccountTypeChoice } from './AccountTypeChoice';
import {
  AUTH_LINK,
  AcceptTermsField,
  ApiErrorAlert,
  AuthSubmitButton,
  AuthTextField,
} from './AuthFormParts';
import { OrDivider } from './AuthHeading';
import { PasswordRules } from './PasswordRules';
import { SocialButtons } from './SocialButtons';
import { VerifyEmailCode } from './VerifyEmailCode';

/*
 * Les deux onglets de la fenêtre de connexion. Champs en pilule et libellés lus seulement par les lecteurs
 * d'écran (variante `modal` des morceaux de `AuthFormParts`, comme la maquette).
 */

/** Une adresse de page d'authentification qui ramène ensuite à la page en cours. */
function withRetour(path: string, retour: string | undefined) {
  return retour ? `${path}?retour=${encodeURIComponent(retour)}` : path;
}

interface SignInPanelProps {
  form: UseFormReturn<SignInInput>;
  /** La page en cours (absente sur l'accueil), pour y revenir après une autre page. */
  retour: string | undefined;
  onSignedIn(session: Session): void;
  /** On quitte la modal pour une autre page (mot de passe oublié, comptes de démo). */
  onLeave(): void;
}

/**
 * Onglet « Se connecter » : e-mail + mot de passe → `useSignIn` (le même appel que la page `/connexion`),
 * « Mot de passe oublié ? » (la page existante), Google, et un lien vers les comptes de démo.
 */
export function SignInPanel({ form, retour, onSignedIn, onLeave }: SignInPanelProps) {
  const signIn = useSignIn();
  const onSubmit = form.handleSubmit((values) => signIn.mutate(values, { onSuccess: onSignedIn }));

  return (
    <div className="flex flex-col gap-5">
      <ApiErrorAlert
        error={signIn.error}
        fallback="La connexion a échoué. Réessaie dans un instant."
      />
      <Form {...form}>
        <form
          onSubmit={onSubmit}
          noValidate
          aria-label="Se connecter avec un e-mail"
          className="flex flex-col gap-4"
        >
          <AuthTextField
            control={form.control}
            name="email"
            label="Adresse e-mail"
            icon={Mail}
            variant="modal"
            type="email"
            autoComplete="email"
            placeholder="Adresse e-mail"
          />
          <AuthTextField
            control={form.control}
            name="password"
            label="Mot de passe"
            icon={LockKeyhole}
            variant="modal"
            password
            autoComplete="current-password"
            placeholder="Mot de passe"
          />
          <Link
            to={withRetour('/mot-de-passe-oublie', retour)}
            onClick={onLeave}
            className={`self-end text-[15px] ${AUTH_LINK}`}
          >
            Mot de passe oublié ?
          </Link>
          <AuthSubmitButton
            pending={signIn.isPending}
            pendingLabel="Connexion…"
            variant="modal"
            className="mt-1"
          >
            Se connecter
          </AuthSubmitButton>
        </form>
      </Form>

      <OrDivider />
      <SocialButtons availableOnly retour={retour ?? '/'} buttonClassName="h-[54px]" />

      {showsDemoAccounts() && (
        <p className="text-center text-sm text-muted-foreground">
          Version de démonstration :{' '}
          <Link to={withRetour('/connexion', retour)} onClick={onLeave} className={AUTH_LINK}>
            comptes de test
          </Link>
        </p>
      )}
    </div>
  );
}

interface SignUpPanelProps {
  form: UseFormReturn<SignUpWithConfirmFormValues>;
  /** L'e-mail qui attend son code à 6 chiffres (2ᵉ étape), sinon `null`. */
  pendingEmail: string | null;
  onCodeSent(email: string | null): void;
  onSignedIn(session: Session): void;
}

/**
 * Onglet « S'inscrire », en deux étapes comme la page `/inscription` :
 * 1. type de compte (V2-1a), prénom, e-mail, mot de passe (et sa confirmation), conditions → `useSignUp`
 *    « envoie » un code ;
 * 2. le code à 6 chiffres → `useVerifyOtp` crée le compte et ouvre la session.
 * Prénom ET nom (question n° 68, 11/12/2026).
 */
export function SignUpPanel({ form, pendingEmail, onCodeSent, onSignedIn }: SignUpPanelProps) {
  return pendingEmail ? (
    <VerifyEmailCode
      email={pendingEmail}
      onChangeEmail={() => onCodeSent(null)}
      onSignedIn={onSignedIn}
      variant="modal"
    />
  ) : (
    <SignUpStep form={form} onCodeSent={onCodeSent} onSignedIn={onSignedIn} />
  );
}

function SignUpStep({
  form,
  onCodeSent,
  onSignedIn,
}: {
  form: UseFormReturn<SignUpWithConfirmFormValues>;
  onCodeSent(email: string): void;
  onSignedIn(session: Session): void;
}) {
  const password = useWatch({ control: form.control, name: 'password' });
  const { signUp, onSubmit, serverError } = useSignUpSubmit(form, { onCodeSent, onSignedIn });

  return (
    <div className="flex flex-col gap-5">
      <ApiErrorAlert
        error={serverError}
        fallback="L’inscription a échoué. Réessaie dans un instant."
      />
      <Form {...form}>
        <form
          onSubmit={onSubmit}
          noValidate
          aria-label="Créer un compte"
          className="flex flex-col gap-4"
        >
          <FormField
            control={form.control}
            name="accountType"
            render={({ field }) => (
              <AccountTypeChoice
                compact
                value={field.value ?? 'client'}
                onChange={field.onChange}
              />
            )}
          />
          <AuthTextField
            control={form.control}
            name="firstName"
            label="Prénom"
            icon={UserRound}
            variant="modal"
            autoComplete="given-name"
            placeholder="Prénom"
          />
          <AuthTextField
            control={form.control}
            name="lastName"
            label="Nom"
            icon={UserRound}
            variant="modal"
            autoComplete="family-name"
            placeholder="Nom"
          />
          <AuthTextField
            control={form.control}
            name="email"
            label="Adresse e-mail"
            icon={Mail}
            variant="modal"
            type="email"
            autoComplete="email"
            placeholder="Adresse e-mail"
          />
          <AuthTextField
            control={form.control}
            name="password"
            label="Mot de passe"
            icon={LockKeyhole}
            variant="modal"
            itemClassName="gap-2"
            password
            autoComplete="new-password"
            placeholder="Mot de passe"
          >
            <PasswordRules value={password} />
          </AuthTextField>
          <AuthTextField
            control={form.control}
            name="confirmPassword"
            label="Confirmation du mot de passe"
            icon={LockKeyhole}
            variant="modal"
            password
            autoComplete="new-password"
            placeholder="Confirmez le mot de passe"
          />
          <AcceptTermsField control={form.control} name="acceptTerms" className="gap-1.5 px-1" />
          <AuthSubmitButton
            pending={signUp.isPending}
            pendingLabel="Création…"
            variant="modal"
            className="mt-1"
          >
            Créer mon compte
          </AuthSubmitButton>
        </form>
      </Form>
    </div>
  );
}
