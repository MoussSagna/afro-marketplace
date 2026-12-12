import {
  ApiError,
  otpFormSchema,
  useResendOtp,
  useSignIn,
  useSignUp,
  useVerifyOtp,
  type OtpFormValues,
  type Session,
  type SignInInput,
  type SignUpWithConfirmFormValues,
} from '@afro/common';
import { zodResolver } from '@hookform/resolvers/zod';
import { KeyRound, Loader2, LockKeyhole, Mail, UserRound } from 'lucide-react';
import { useForm, useWatch, type UseFormReturn } from 'react-hook-form';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { showsDemoAccounts } from '@/lib/demoAccounts';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { AccountTypeChoice } from './AccountTypeChoice';
import { FormAlert, OrDivider } from './AuthHeading';
import { AuthInput, PasswordInput } from './AuthInput';
import { PasswordRules } from './PasswordRules';
import { SocialButtons } from './SocialButtons';
import { DemoCodeHint } from './DemoCodeHint';

/** Les champs de la modal : en pilule, comme la maquette (les champs des pages restent arrondis à 16 px). */
const FIELD = 'h-[54px] rounded-full';
/** Les libellés restent lus par les lecteurs d'écran ; à l'écran, le texte d'exemple suffit (maquette). */
const LABEL = 'sr-only';
const SUBMIT = 'h-[54px] w-full rounded-full text-[17px] font-semibold';
const LINK =
  'rounded-sm font-semibold text-primary underline underline-offset-4 outline-none hover:text-primary-hover focus-visible:ring-[3px] focus-visible:ring-ring';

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
      {signIn.isError && (
        <FormAlert>
          {signIn.error instanceof ApiError
            ? signIn.error.message
            : 'La connexion a échoué. Réessaie dans un instant.'}
        </FormAlert>
      )}
      <Form {...form}>
        <form
          onSubmit={onSubmit}
          noValidate
          aria-label="Se connecter avec un e-mail"
          className="flex flex-col gap-4"
        >
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem className="gap-1.5">
                <FormLabel className={LABEL}>Adresse e-mail</FormLabel>
                <FormControl>
                  <AuthInput
                    icon={Mail}
                    type="email"
                    autoComplete="email"
                    placeholder="Adresse e-mail"
                    className={FIELD}
                    {...field}
                  />
                </FormControl>
                <FormMessage className="px-4" />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem className="gap-1.5">
                <FormLabel className={LABEL}>Mot de passe</FormLabel>
                <FormControl>
                  <PasswordInput
                    icon={LockKeyhole}
                    autoComplete="current-password"
                    placeholder="Mot de passe"
                    className={FIELD}
                    {...field}
                  />
                </FormControl>
                <FormMessage className="px-4" />
              </FormItem>
            )}
          />
          <Link
            to={withRetour('/mot-de-passe-oublie', retour)}
            onClick={onLeave}
            className={`self-end text-[15px] ${LINK}`}
          >
            Mot de passe oublié ?
          </Link>
          <Button type="submit" size="lg" disabled={signIn.isPending} className={`mt-1 ${SUBMIT}`}>
            {signIn.isPending ? (
              <>
                <Loader2 className="animate-spin" aria-hidden /> Connexion…
              </>
            ) : (
              'Se connecter'
            )}
          </Button>
        </form>
      </Form>

      <OrDivider />
      <SocialButtons availableOnly retour={retour ?? '/'} buttonClassName="h-[54px]" />

      {showsDemoAccounts() && (
        <p className="text-center text-sm text-muted-foreground">
          Version de démonstration :{' '}
          <Link to={withRetour('/connexion', retour)} onClick={onLeave} className={LINK}>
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
    <VerifyCodeStep
      email={pendingEmail}
      onChangeEmail={() => onCodeSent(null)}
      onSignedIn={onSignedIn}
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
  const signUp = useSignUp();
  const password = useWatch({ control: form.control, name: 'password' });

  // La confirmation ne part pas à l'API : elle n'est vérifiée que dans le formulaire.
  const onSubmit = form.handleSubmit(({ confirmPassword: _confirm, ...values }) =>
    signUp.mutate(
      { ...values, acceptTerms: true },
      {
        // Sans confirmation de l'e-mail (session déjà ouverte), on saute l'étape du code.
        onSuccess: ({ email, session }) => (session ? onSignedIn(session) : onCodeSent(email)),
        onError: (error) => {
          // E-mail déjà pris : le message va sous le champ concerné.
          if (error instanceof ApiError && error.code === 'email_taken') {
            form.setError('email', { message: error.message });
          }
        },
      },
    ),
  );
  const serverError =
    signUp.isError && !(signUp.error instanceof ApiError && signUp.error.code === 'email_taken');

  return (
    <div className="flex flex-col gap-5">
      {serverError && (
        <FormAlert>
          {signUp.error instanceof ApiError
            ? signUp.error.message
            : 'L’inscription a échoué. Réessaie dans un instant.'}
        </FormAlert>
      )}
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
          <FormField
            control={form.control}
            name="firstName"
            render={({ field }) => (
              <FormItem className="gap-1.5">
                <FormLabel className={LABEL}>Prénom</FormLabel>
                <FormControl>
                  <AuthInput
                    icon={UserRound}
                    autoComplete="given-name"
                    placeholder="Prénom"
                    className={FIELD}
                    {...field}
                  />
                </FormControl>
                <FormMessage className="px-4" />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="lastName"
            render={({ field }) => (
              <FormItem className="gap-1.5">
                <FormLabel className={LABEL}>Nom</FormLabel>
                <FormControl>
                  <AuthInput
                    icon={UserRound}
                    autoComplete="family-name"
                    placeholder="Nom"
                    className={FIELD}
                    {...field}
                  />
                </FormControl>
                <FormMessage className="px-4" />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem className="gap-1.5">
                <FormLabel className={LABEL}>Adresse e-mail</FormLabel>
                <FormControl>
                  <AuthInput
                    icon={Mail}
                    type="email"
                    autoComplete="email"
                    placeholder="Adresse e-mail"
                    className={FIELD}
                    {...field}
                  />
                </FormControl>
                <FormMessage className="px-4" />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem className="gap-2">
                <FormLabel className={LABEL}>Mot de passe</FormLabel>
                <FormControl>
                  <PasswordInput
                    icon={LockKeyhole}
                    autoComplete="new-password"
                    placeholder="Mot de passe"
                    className={FIELD}
                    {...field}
                  />
                </FormControl>
                <div className="px-4">
                  <PasswordRules value={password} />
                </div>
                <FormMessage className="px-4" />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="confirmPassword"
            render={({ field }) => (
              <FormItem className="gap-1.5">
                <FormLabel className={LABEL}>Confirmation du mot de passe</FormLabel>
                <FormControl>
                  <PasswordInput
                    icon={LockKeyhole}
                    autoComplete="new-password"
                    placeholder="Confirmez le mot de passe"
                    className={FIELD}
                    {...field}
                  />
                </FormControl>
                <FormMessage className="px-4" />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="acceptTerms"
            render={({ field }) => (
              <FormItem className="gap-1.5 px-1">
                <div className="flex items-start gap-3">
                  <FormControl>
                    <input
                      type="checkbox"
                      checked={field.value}
                      onChange={(event) => field.onChange(event.target.checked)}
                      onBlur={field.onBlur}
                      name={field.name}
                      ref={field.ref}
                      className="mt-0.5 size-5 shrink-0 accent-primary"
                    />
                  </FormControl>
                  <FormLabel className="block text-[15px] leading-snug font-normal">
                    J’accepte les{' '}
                    <Link
                      to="/cgu"
                      target="_blank"
                      className="font-semibold text-primary underline"
                    >
                      conditions d’utilisation
                    </Link>{' '}
                    et la{' '}
                    <Link
                      to="/confidentialite"
                      target="_blank"
                      className="font-semibold text-primary underline"
                    >
                      politique de confidentialité
                    </Link>
                  </FormLabel>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" size="lg" disabled={signUp.isPending} className={`mt-1 ${SUBMIT}`}>
            {signUp.isPending ? (
              <>
                <Loader2 className="animate-spin" aria-hidden /> Création…
              </>
            ) : (
              'Créer mon compte'
            )}
          </Button>
        </form>
      </Form>
    </div>
  );
}

function VerifyCodeStep({
  email,
  onChangeEmail,
  onSignedIn,
}: {
  email: string;
  onChangeEmail(): void;
  onSignedIn(session: Session): void;
}) {
  const verify = useVerifyOtp();
  const resend = useResendOtp();
  const form = useForm<OtpFormValues>({
    resolver: zodResolver(otpFormSchema),
    defaultValues: { code: '' },
  });

  const onSubmit = form.handleSubmit(({ code }) =>
    verify.mutate(
      { email, code, purpose: 'sign-up' },
      { onSuccess: (session) => session && onSignedIn(session) },
    ),
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2 text-center">
        <h3 className="font-display text-xl font-bold">Vérifiez votre e-mail</h3>
        <p className="text-muted-foreground">
          Nous avons envoyé un code à 6 chiffres à{' '}
          <span className="font-semibold text-foreground">{email}</span>.
        </p>
      </div>
      <DemoCodeHint className="p-3" />
      {verify.isError && (
        <FormAlert>
          {verify.error instanceof ApiError
            ? verify.error.message
            : 'La vérification a échoué. Réessaie dans un instant.'}
        </FormAlert>
      )}
      {resend.isSuccess && (
        <p role="status" className="text-center text-success">
          Nouveau code envoyé.
        </p>
      )}
      <Form {...form}>
        <form
          onSubmit={onSubmit}
          noValidate
          aria-label="Vérifier le code"
          className="flex flex-col gap-4"
        >
          <FormField
            control={form.control}
            name="code"
            render={({ field }) => (
              <FormItem className="gap-1.5">
                <FormLabel className={LABEL}>Code à 6 chiffres</FormLabel>
                <FormControl>
                  <AuthInput
                    icon={KeyRound}
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    placeholder="Code à 6 chiffres"
                    className={`${FIELD} tracking-[0.2em]`}
                    {...field}
                  />
                </FormControl>
                <FormMessage className="px-4" />
              </FormItem>
            )}
          />
          <Button type="submit" size="lg" disabled={verify.isPending} className={SUBMIT}>
            {verify.isPending ? (
              <>
                <Loader2 className="animate-spin" aria-hidden /> Vérification…
              </>
            ) : (
              'Confirmer'
            )}
          </Button>
        </form>
      </Form>
      <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-[15px]">
        <button
          type="button"
          onClick={() => resend.mutate({ email, purpose: 'sign-up' })}
          disabled={resend.isPending}
          className={LINK}
        >
          Renvoyer le code
        </button>
        <button type="button" onClick={onChangeEmail} className={LINK}>
          Modifier l’e-mail
        </button>
      </div>
    </div>
  );
}
