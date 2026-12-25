import { useCallback } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import type {
  CompleteGoogleSignInInput,
  ForgotPasswordInput,
  StartGoogleSignInInput,
  ResendOtpInput,
  ChangePasswordInput,
  ResetPasswordInput,
  SignInInput,
  SignUpInput,
  UpdateMeInput,
  VerifyOtpInput,
} from '../types';
import { useApiClient } from './ApiClientContext';
import { queryKeys } from './queryKeys';

/** Les comptes proposés sur la page de connexion de démo. */
export function useDemoAccounts() {
  const api = useApiClient();
  return useQuery({
    queryKey: queryKeys.auth.demoAccounts,
    queryFn: () => api.listDemoAccounts(),
    staleTime: Infinity,
  });
}

/**
 * Se connecter avec un compte de démo. La session renvoyée est à ranger
 * côté application (le web la garde dans un store Zustand).
 */
export function useSignInAsDemo() {
  const api = useApiClient();
  return useMutation({ mutationFn: (userId: string) => api.signInAsDemo(userId) });
}

/** C8 : modifier son compte. Le web met ensuite la session à jour avec la réponse. */
export function useUpdateMe() {
  const api = useApiClient();
  return useMutation({ mutationFn: (input: UpdateMeInput) => api.updateMe(input) });
}

/** Le tutoriel de bienvenue est vu : retenu dans le compte. Le web met ensuite sa session à jour. */
export function useMarkTutorialSeen() {
  const api = useApiClient();
  return useMutation({ mutationFn: () => api.markTutorialSeen() });
}

/** La carte « Premiers pas » est masquée ou finie : retenu dans le compte. */
export function useDismissGettingStarted() {
  const api = useApiClient();
  return useMutation({ mutationFn: () => api.dismissGettingStarted() });
}

/** C8 : changer son mot de passe (le mot de passe actuel est vérifié par le serveur). */
export function useChangePassword() {
  const api = useApiClient();
  return useMutation({ mutationFn: (input: ChangePasswordInput) => api.changePassword(input) });
}

/** C8 : supprimer son compte (anonymisation RGPD). Le web ferme ensuite la session. */
export function useDeleteMe() {
  const api = useApiClient();
  return useMutation({ mutationFn: () => api.deleteMe() });
}

/*
 * Connexion et inscription par email (lot M5). Chaque hook renvoie une mutation :
 * l'application range ensuite la session (store Zustand) et change d'écran.
 */

/** Inscription : crée une inscription en attente, un code est « envoyé ». */
export function useSignUp() {
  const api = useApiClient();
  return useMutation({ mutationFn: (input: SignUpInput) => api.signUp(input) });
}

/** Vérifie le code à 6 chiffres (session pour une inscription, null pour un mot de passe oublié). */
export function useVerifyOtp() {
  const api = useApiClient();
  return useMutation({ mutationFn: (input: VerifyOtpInput) => api.verifyOtp(input) });
}

export function useResendOtp() {
  const api = useApiClient();
  return useMutation({ mutationFn: (input: ResendOtpInput) => api.resendOtp(input) });
}

export function useSignIn() {
  const api = useApiClient();
  return useMutation({ mutationFn: (input: SignInInput) => api.signIn(input) });
}

/** S12 : « Continuer avec Google » renvoie l'adresse de la page Google à ouvrir. */
export function useStartGoogleSignIn() {
  const api = useApiClient();
  return useMutation({
    mutationFn: (input: StartGoogleSignInInput) => api.startGoogleSignIn(input),
  });
}

/** S12 : au retour de Google, échange le code contre une session (à ranger côté application). */
export function useCompleteGoogleSignIn() {
  const api = useApiClient();
  return useMutation({
    mutationFn: (input: CompleteGoogleSignInInput) => api.completeGoogleSignIn(input),
  });
}

/**
 * Ferme la session côté serveur (Supabase oublie le jeton). Ne rejette jamais : l'app se
 * déconnecte de toute façon (elle vide sa session et son cache), même hors connexion.
 */
export function useServerSignOut(): () => Promise<void> {
  const api = useApiClient();
  return useCallback(() => api.signOut().catch(() => undefined), [api]);
}

export function useForgotPassword() {
  const api = useApiClient();
  return useMutation({ mutationFn: (input: ForgotPasswordInput) => api.forgotPassword(input) });
}

export function useResetPassword() {
  const api = useApiClient();
  return useMutation({ mutationFn: (input: ResetPasswordInput) => api.resetPassword(input) });
}
