import {
  signInInputSchema,
  signUpWithConfirmFormSchema,
  type Session,
  type SignInInput,
  type SignUpWithConfirmFormValues,
} from '@afro/common';
import { zodResolver } from '@hookform/resolvers/zod';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import { X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useLocation } from 'react-router';
import { Logo } from '@/components/Logo';
import { cn } from '@/lib/utils';
import { useAuthModalStore, type AuthModalTab } from '@/stores/authModal';
import { useToastStore } from '@/stores/toasts';
import { useStartSession } from '../lib/useCompleteSignIn';
import { SignInPanel, SignUpPanel } from './AuthModalForms';

/** Ouverture et fermeture : 240 ms (entre 200 et 300 ms), sans rebond. */
const TRANSITION = { duration: 0.24, ease: [0.22, 1, 0.36, 1] } as const;

const TABS: { value: AuthModalTab; label: string }[] = [
  { value: 'sign-in', label: 'Se connecter' },
  { value: 'sign-up', label: 'S’inscrire' },
];

/**
 * La modal « Se connecter ou s'inscrire » (V2), montée une seule fois dans `RootRoute`.
 * On l'ouvre de n'importe où avec `useAuthModalStore().openAuthModal()` : icône Profil, menu Hamburger…
 *
 * - Radix Dialog : fermeture avec la croix, Échap ou un clic à côté ; focus gardé dans la modal, puis rendu au
 *   bouton qui l'a ouverte ; défilement de la page bloqué derrière.
 * - Motion : voile 0 → 1, modal 0 → 1 et 0,96 → 1 en 240 ms ; rien avec « réduire les animations ».
 * - Les formulaires réutilisent l'authentification existante (`useSignIn`, `useSignUp`, `useVerifyOtp`, schémas
 *   de `@afro/common`). Après la connexion, la personne reste sur la page (pas de redirection).
 */
export function AuthModal() {
  const open = useAuthModalStore((state) => state.open);
  const closeAuthModal = useAuthModalStore((state) => state.closeAuthModal);
  const returnFocusTo = useAuthModalStore((state) => state.returnFocusTo);
  const reduceMotion = useReducedMotion();
  const transition = reduceMotion ? { duration: 0 } : TRANSITION;

  return (
    <DialogPrimitive.Root open={open} onOpenChange={(next) => !next && closeAuthModal()}>
      <AnimatePresence>
        {open && (
          <DialogPrimitive.Portal forceMount>
            <DialogPrimitive.Overlay forceMount asChild>
              <motion.div
                data-testid="auth-modal-overlay"
                className="fixed inset-0 z-50 bg-foreground/45 backdrop-blur-[6px]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={transition}
              />
            </DialogPrimitive.Overlay>
            {/* Le cadre qui centre la modal, avec 16 px de marge et les zones de sécurité du téléphone.
                Il laisse passer les clics : un clic à côté de la modal atteint le voile et la ferme. */}
            <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center pt-[max(16px,env(safe-area-inset-top))] pr-[max(16px,env(safe-area-inset-right))] pb-[max(16px,env(safe-area-inset-bottom))] pl-[max(16px,env(safe-area-inset-left))]">
              <DialogPrimitive.Content
                forceMount
                asChild
                onCloseAutoFocus={(event) => {
                  // Le focus revient au bouton d'ouverture (Profil, Hamburger), s'il est encore affiché.
                  if (returnFocusTo?.isConnected) {
                    event.preventDefault();
                    returnFocusTo.focus();
                  }
                }}
              >
                <motion.div
                  className={cn(
                    'pointer-events-auto relative max-h-full w-[600px] max-w-full overflow-x-hidden overflow-y-auto overscroll-contain',
                    'rounded-3xl bg-card shadow-[0_24px_64px_rgba(43,26,18,0.22)] outline-none',
                    // Le fond crème très clair de la maquette : un léger halo sable en haut de la modal.
                    'bg-[radial-gradient(120%_60%_at_50%_0%,var(--muted)_0%,transparent_70%)]',
                  )}
                  initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                  transition={transition}
                >
                  <AuthModalBody onDone={closeAuthModal} />
                </motion.div>
              </DialogPrimitive.Content>
            </div>
          </DialogPrimitive.Portal>
        )}
      </AnimatePresence>
    </DialogPrimitive.Root>
  );
}

/**
 * Le contenu de la modal. Les deux formulaires vivent ici, au-dessus des onglets : changer d'onglet ne perd
 * rien de ce qui a été tapé, et l'e-mail saisi d'un côté est repris de l'autre s'il y est vide.
 */
function AuthModalBody({ onDone }: { onDone(): void }) {
  const tab = useAuthModalStore((state) => state.tab);
  const setTab = useAuthModalStore((state) => state.setTab);
  const reduceMotion = useReducedMotion();
  const startSession = useStartSession({ stayOnPage: true });
  const showToast = useToastStore((state) => state.show);
  const location = useLocation();
  // La page où revenir si l'on passe par une autre page (Google, mot de passe oublié, comptes de démo).
  const here = location.pathname + location.search;
  const retour = here === '/' ? undefined : here;
  // L'e-mail en attente du code à 6 chiffres (2ᵉ étape de l'inscription).
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);

  const signInForm = useForm<SignInInput>({
    resolver: zodResolver(signInInputSchema),
    defaultValues: { email: '', password: '' },
  });
  const signUpForm = useForm<SignUpWithConfirmFormValues>({
    resolver: zodResolver(signUpWithConfirmFormSchema),
    defaultValues: {
      accountType: 'client',
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      confirmPassword: '',
      acceptTerms: false,
    },
  });

  function changeTab(next: AuthModalTab) {
    const signInEmail = signInForm.getValues('email');
    const signUpEmail = signUpForm.getValues('email');
    if (next === 'sign-up' && signInEmail && !signUpEmail)
      signUpForm.setValue('email', signInEmail);
    if (next === 'sign-in' && signUpEmail && !signInEmail)
      signInForm.setValue('email', signUpEmail);
    setTab(next);
  }

  function finish(session: Session) {
    startSession(session);
    onDone();
    showToast({ title: `Bienvenue, ${session.user.firstName} !` });
  }

  return (
    <div className="flex flex-col items-center gap-6 px-5 pt-8 pb-7 sm:gap-7 sm:px-12 sm:pt-10 sm:pb-10">
      <DialogPrimitive.Close
        aria-label="Fermer"
        className="absolute top-4 right-4 flex size-11 items-center justify-center rounded-full bg-muted text-foreground transition-colors outline-none hover:bg-secondary focus-visible:ring-[3px] focus-visible:ring-ring sm:top-5 sm:right-5"
      >
        <X className="size-5" strokeWidth={2} aria-hidden />
      </DialogPrimitive.Close>

      <div className="flex flex-col items-center gap-4 text-center">
        <Logo variant="symbol" className="h-11 sm:h-14" />
        <DialogPrimitive.Title className="font-display text-[26px] leading-tight font-bold sm:text-[32px]">
          Se connecter ou s’inscrire
        </DialogPrimitive.Title>
        <DialogPrimitive.Description className="max-w-[440px] text-base text-muted-foreground sm:text-[17px]">
          Accédez à votre espace Wenzee pour organiser vos événements, enregistrer vos favoris et
          contacter des prestataires.
        </DialogPrimitive.Description>
      </div>

      <TabsPrimitive.Root
        value={tab}
        onValueChange={(value) => changeTab(value as AuthModalTab)}
        className="flex w-full flex-col gap-6"
      >
        <TabsPrimitive.List
          aria-label="Se connecter ou s’inscrire"
          className="grid grid-cols-2 gap-1 rounded-2xl bg-muted p-1"
        >
          {TABS.map(({ value, label }) => (
            <TabsPrimitive.Trigger
              key={value}
              value={value}
              className={cn(
                'relative h-12 rounded-xl text-base font-semibold transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring sm:text-[17px]',
                'text-foreground/80 hover:text-foreground data-[state=active]:text-primary',
              )}
            >
              {tab === value && (
                // Le fond blanc, l'ombre et le trait orange glissent d'un onglet à l'autre.
                <motion.span
                  layoutId="auth-modal-tab"
                  aria-hidden
                  data-testid="auth-modal-tab-indicator"
                  className="absolute inset-0 overflow-hidden rounded-xl bg-card shadow-[0_2px_8px_rgba(43,26,18,0.10)]"
                  transition={reduceMotion ? { duration: 0 } : { duration: 0.22, ease: 'easeOut' }}
                >
                  <span className="absolute inset-x-0 bottom-0 h-[3px] bg-ochre" />
                </motion.span>
              )}
              <span className="relative">{label}</span>
            </TabsPrimitive.Trigger>
          ))}
        </TabsPrimitive.List>

        <TabsPrimitive.Content value="sign-in" className="outline-none">
          <TabPanel reduceMotion={reduceMotion}>
            <SignInPanel form={signInForm} retour={retour} onSignedIn={finish} onLeave={onDone} />
          </TabPanel>
        </TabsPrimitive.Content>
        <TabsPrimitive.Content value="sign-up" className="outline-none">
          <TabPanel reduceMotion={reduceMotion}>
            <SignUpPanel
              form={signUpForm}
              pendingEmail={pendingEmail}
              onCodeSent={setPendingEmail}
              onSignedIn={finish}
            />
          </TabPanel>
        </TabsPrimitive.Content>
      </TabsPrimitive.Root>
    </div>
  );
}

/** Le contenu d'un onglet : un fondu discret (et 4 px de glissé) quand on change d'onglet. */
function TabPanel({
  reduceMotion,
  children,
}: {
  reduceMotion: boolean | null;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
}
