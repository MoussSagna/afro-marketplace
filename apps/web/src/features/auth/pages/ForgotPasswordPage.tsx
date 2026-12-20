import {
  forgotPasswordFormSchema,
  resetPasswordFormSchema,
  useForgotPassword,
  useResetPassword,
  type ForgotPasswordFormValues,
  type ResetPasswordFormValues,
} from '@afro/common';
import { zodResolver } from '@hookform/resolvers/zod';
import { KeyRound, LockKeyhole, Mail } from 'lucide-react';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Link } from 'react-router';
import { Form } from '@/components/ui/form';
import { usePageMeta } from '@/hooks/usePageMeta';
import {
  AUTH_LINK,
  ApiErrorAlert,
  AuthSubmitButton,
  AuthTextField,
} from '../components/AuthFormParts';
import { AuthHeading } from '../components/AuthHeading';
import { DemoCodeHint } from '../components/DemoCodeHint';
import { PasswordRules } from '../components/PasswordRules';
import { useAuthLink, useCompleteSignIn } from '../lib/useCompleteSignIn';

/**
 * Mot de passe oublié (simulé, comme dans l'app mobile) :
 * 1. l'email → `useForgotPassword` (même réponse que le compte existe ou non) ;
 * 2. le code (toujours `123456` en démo) et le nouveau mot de passe → `useResetPassword`,
 *    qui ouvre la session. Puis, comme à la connexion : `?retour=` ou l'espace du compte.
 */
export function ForgotPasswordPage() {
  usePageMeta('Mot de passe oublié');
  const [email, setEmail] = useState<string | null>(null);
  return email ? (
    <ResetStep email={email} onChangeEmail={() => setEmail(null)} />
  ) : (
    <EmailStep onCodeSent={setEmail} />
  );
}

function EmailStep({ onCodeSent }: { onCodeSent(email: string): void }) {
  const forgot = useForgotPassword();
  const authLink = useAuthLink();
  const form = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordFormSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = form.handleSubmit(({ email }) =>
    forgot.mutate({ email }, { onSuccess: () => onCodeSent(email) }),
  );

  return (
    <>
      <AuthHeading title="Mot de passe oublié ?">
        Indiquez votre e-mail : nous vous envoyons un code pour en choisir un nouveau.
      </AuthHeading>

      <ApiErrorAlert
        error={forgot.error}
        fallback="L’envoi du code a échoué. Réessaie dans un instant."
      />

      <Form {...form}>
        <form
          onSubmit={onSubmit}
          noValidate
          aria-label="Recevoir un code"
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
          <AuthSubmitButton pending={forgot.isPending} pendingLabel="Envoi…">
            Envoyer le code
          </AuthSubmitButton>
        </form>
      </Form>

      <Link to={authLink('/connexion')} className={`text-[17px] ${AUTH_LINK}`}>
        Retour à la connexion
      </Link>
    </>
  );
}

function ResetStep({ email, onChangeEmail }: { email: string; onChangeEmail(): void }) {
  const reset = useResetPassword();
  const completeSignIn = useCompleteSignIn();
  const form = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordFormSchema),
    defaultValues: { code: '', password: '', confirmPassword: '' },
  });
  const password = useWatch({ control: form.control, name: 'password' });

  const onSubmit = form.handleSubmit(({ code, password: newPassword }) =>
    reset.mutate({ email, code, password: newPassword }, { onSuccess: completeSignIn }),
  );

  return (
    <>
      <AuthHeading title="Nouveau mot de passe">
        Si un compte existe, nous avons envoyé un code à 6 chiffres à{' '}
        <span className="font-semibold text-foreground">{email}</span>.
      </AuthHeading>
      <DemoCodeHint className="p-4" />

      <ApiErrorAlert
        error={reset.error}
        fallback="Le changement a échoué. Réessaie dans un instant."
      />

      <Form {...form}>
        <form
          onSubmit={onSubmit}
          noValidate
          aria-label="Choisir un nouveau mot de passe"
          className="flex w-full flex-col gap-6"
        >
          <AuthTextField
            control={form.control}
            name="code"
            label="Code à 6 chiffres"
            icon={KeyRound}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            placeholder="000000"
            className="tracking-[0.3em]"
          />
          <AuthTextField
            control={form.control}
            name="password"
            label="Nouveau mot de passe"
            icon={LockKeyhole}
            password
            autoComplete="new-password"
            placeholder="Choisissez un mot de passe"
          >
            <PasswordRules value={password} />
          </AuthTextField>
          <AuthTextField
            control={form.control}
            name="confirmPassword"
            label="Confirmez le mot de passe"
            icon={LockKeyhole}
            password
            autoComplete="new-password"
            placeholder="Le même mot de passe"
          />
          <AuthSubmitButton pending={reset.isPending} pendingLabel="Enregistrement…">
            Enregistrer et me connecter
          </AuthSubmitButton>
        </form>
      </Form>

      <button type="button" onClick={onChangeEmail} className={`text-[15px] ${AUTH_LINK}`}>
        Modifier l’e-mail
      </button>
    </>
  );
}
