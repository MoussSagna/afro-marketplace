import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface ProSidebarState {
  /** Vrai quand le menu latéral de l'espace pro est réduit aux icônes (76 px). */
  collapsed: boolean;
  toggle(): void;
}

/**
 * L'état du menu latéral de l'espace pro (ouvert ou réduit), gardé dans le navigateur (localStorage) :
 * réduit une fois, il le reste à la visite suivante (demande de Mouss, 15/12/2026).
 */
export const useProSidebarStore = create<ProSidebarState>()(
  persist(
    (set) => ({
      collapsed: false,
      toggle: () => set(({ collapsed }) => ({ collapsed: !collapsed })),
    }),
    {
      name: 'afro-marketplace:pro-sidebar',
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
