import { create } from 'zustand';

/** Les deux onglets de la modal de connexion. */
export type AuthModalTab = 'sign-in' | 'sign-up';

interface AuthModalState {
  open: boolean;
  tab: AuthModalTab;
  /** L'élément qui reprend le focus à la fermeture (le bouton qui a ouvert la modal). */
  returnFocusTo: HTMLElement | null;
  openAuthModal(options?: { tab?: AuthModalTab; returnFocusTo?: HTMLElement | null }): void;
  setTab(tab: AuthModalTab): void;
  closeAuthModal(): void;
}

/**
 * La modal « Se connecter ou s'inscrire » (V2) : une seule modal pour tout le site, montée une fois dans
 * `RootRoute`. N'importe quel composant l'ouvre avec `openAuthModal()` (icône Profil, menu Hamburger…),
 * sans dupliquer sa logique ni changer de page.
 */
export const useAuthModalStore = create<AuthModalState>()((set) => ({
  open: false,
  tab: 'sign-in',
  returnFocusTo: null,
  openAuthModal: ({ tab = 'sign-in', returnFocusTo } = {}) =>
    set({
      open: true,
      tab,
      returnFocusTo:
        returnFocusTo ??
        (document.activeElement instanceof HTMLElement ? document.activeElement : null),
    }),
  setTab: (tab) => set({ tab }),
  closeAuthModal: () => set({ open: false }),
}));
