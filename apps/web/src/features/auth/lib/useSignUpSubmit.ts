import { ApiError, useSignUp, type Session, type SignUpFormValues } from '@afro/common';
import type { FieldValues, Path, UseFormReturn } from 'react-hook-form';

interface SignUpHandlers {
  /** Le code est parti : on passe à l'étape du code à 6 chiffres. */
  onCodeSent(email: string): void;
  /** Supabase ne demande pas de confirmer l'e-mail : la session est déjà ouverte, on saute l'étape du code. */
  onSignedIn(session: Session): void;
}

/**
 * L'envoi du formulaire d'inscription, commun à la page `/inscription` et à la fenêtre de connexion :
 * - seuls les champs de l'API partent : la confirmation du mot de passe (fenêtre seulement) reste dans le formulaire ;
 * - un e-mail déjà pris s'affiche sous le champ « Adresse e-mail » ; les autres erreurs, au-dessus du formulaire
 *   (`serverError`).
 */
export function useSignUpSubmit<T extends SignUpFormValues & FieldValues>(
  form: UseFormReturn<T>,
  { onCodeSent, onSignedIn }: SignUpHandlers,
) {
  const signUp = useSignUp();

  const onSubmit = form.handleSubmit((formValues) => {
    // Seuls les champs attendus par l'API partent : pas la confirmation du mot de passe.
    const { accountType, firstName, lastName, email, password } = formValues as SignUpFormValues;
    signUp.mutate(
      { accountType, firstName, lastName, email, password, acceptTerms: true },
      {
        onSuccess: ({ email, session }) => (session ? onSignedIn(session) : onCodeSent(email)),
        onError: (error) => {
          if (error instanceof ApiError && error.code === 'email_taken') {
            form.setError('email' as Path<T>, { message: error.message });
          }
        },
      },
    );
  });

  const emailTaken = signUp.error instanceof ApiError && signUp.error.code === 'email_taken';
  return { signUp, onSubmit, serverError: emailTaken ? null : signUp.error };
}
