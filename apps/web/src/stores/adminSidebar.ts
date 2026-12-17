import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface AdminSidebarState {
  /** Vrai quand le menu latéral du back-office est réduit aux icônes (76 px). */
  collapsed: boolean;
  toggle(): void;
}

/**
 * L'état du menu latéral du back-office (ouvert ou réduit), gardé dans le navigateur (localStorage), comme celui
 * de l'espace pro (`useProSidebarStore`), mais à part : réduire l'un ne réduit pas l'autre.
 */
export const useAdminSidebarStore = create<AdminSidebarState>()(
  persist(
    (set) => ({
      collapsed: false,
      toggle: () => set(({ collapsed }) => ({ collapsed: !collapsed })),
    }),
    {
      name: 'afro-marketplace:admin-sidebar',
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
