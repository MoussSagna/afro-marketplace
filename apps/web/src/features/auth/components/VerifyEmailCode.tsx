import {
  otpFormSchema,
  useResendOtp,
  useVerifyOtp,
  type OtpFormValues,
  type Session,
} from '@afro/common';
import { zodResolver } from '@hookform/resolvers/zod';
import { KeyRound } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Form } from '@/components/ui/form';
import { cn } from '@/lib/utils';
import { AuthHeading } from './AuthHeading';
import {
  AUTH_LINK,
  ApiErrorAlert,
  AuthSubmitButton,
  AuthTextField,
  type AuthVariant,
} from './AuthFormParts';
import { DemoCodeHint } from './DemoCodeHint';

interface VerifyEmailCodeProps {
  email: string;
  onChangeEmail(): void;
  onSignedIn(session: Session): void;
  variant?: AuthVariant;
}

/**
 * 2ᵉ étape de l'inscription, page `/inscription` et fenêtre de connexion : le code à 6 chiffres reçu par e-mail
 * (toujours `123456` en démo) → `useVerifyOtp` crée le compte et ouvre la session. « Renvoyer le code » et
 * « Modifier l'e-mail » sous le formulaire.
 */
export function VerifyEmailCode({
  email,
  onChangeEmail,
  onSignedIn,
  variant = 'page',
}: VerifyEmailCodeProps) {
  const verify = useVerifyOtp();
  const resend = useResendOtp();
  const form = useForm<OtpFormValues>({
    resolver: zodResolver(otpFormSchema),
    defaultValues: { code: '' },
  });
  const modal = variant === 'modal';

  const onSubmit = form.handleSubmit(({ code }) =>
    verify.mutate(
      { email, code, purpose: 'sign-up' },
      { onSuccess: (session) => session && onSignedIn(session) },
    ),
  );

  const sentTo = (
    <>
      Nous avons envoyé un code à 6 chiffres à{' '}
      <span className="font-semibold text-foreground">{email}</span>.
    </>
  );

  const content = (
    <>
      {modal ? (
        <div className="flex flex-col gap-2 text-center">
          <h3 className="font-display text-xl font-bold">Vérifiez votre e-mail</h3>
          <p className="text-muted-foreground">{sentTo}</p>
        </div>
      ) : (
        <AuthHeading title="Vérifiez votre e-mail">{sentTo}</AuthHeading>
      )}
      <DemoCodeHint className={modal ? 'p-3' : 'p-4'} />
      <ApiErrorAlert
        error={verify.error}
        fallback="La vérification a échoué. Réessaie dans un instant."
      />
      {resend.isSuccess && (
        <p role="status" className={cn('text-success', modal && 'text-center')}>
          Nouveau code envoyé.
        </p>
      )}
      <Form {...form}>
        <form
          onSubmit={onSubmit}
          noValidate
          aria-label="Vérifier le code"
          className={cn('flex flex-col', modal ? 'gap-4' : 'w-full gap-6')}
        >
          <AuthTextField
            control={form.control}
            name="code"
            label="Code à 6 chiffres"
            icon={KeyRound}
            variant={variant}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            placeholder={modal ? 'Code à 6 chiffres' : '000000'}
            className={modal ? 'tracking-[0.2em]' : 'tracking-[0.3em]'}
          />
          <AuthSubmitButton
            pending={verify.isPending}
            pendingLabel="Vérification…"
            variant={variant}
          >
            Confirmer
          </AuthSubmitButton>
        </form>
      </Form>
      <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-[15px]">
        <button
          type="button"
          onClick={() => resend.mutate({ email, purpose: 'sign-up' })}
          disabled={resend.isPending}
          className={AUTH_LINK}
        >
          Renvoyer le code
        </button>
        <button type="button" onClick={onChangeEmail} className={AUTH_LINK}>
          Modifier l’e-mail
        </button>
      </div>
    </>
  );

  return modal ? <div className="flex flex-col gap-5">{content}</div> : content;
}
