import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface TutorialState {
  /** L'onboarding a été vu sur ce téléphone, avec ou sans compte. Gardé d'une ouverture de l'app à l'autre. */
  seenOnPhone: boolean;
  markSeenOnPhone(): void;
  /** Vrai quand la personne a demandé à revoir le tutoriel (« Mon compte »). */
  replaying: boolean;
  replay(): void;
  stopReplay(): void;
}

/**
 * L'onboarding, affiché par `TutorialSlot` (app/_layout.tsx) : au premier lancement (`seenOnPhone`), pour un
 * compte neuf (`user.tutorialPending`, dans le compte) ou avec « Revoir le tutoriel ».
 */
export const useTutorialStore = create<TutorialState>()(
  persist(
    (set) => ({
      seenOnPhone: false,
      markSeenOnPhone: () => set({ seenOnPhone: true }),
      replaying: false,
      replay: () => set({ replaying: true }),
      stopReplay: () => set({ replaying: false }),
    }),
    {
      name: 'wenzee:tutorial',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ seenOnPhone }) => ({ seenOnPhone }),
      // Rechargé au démarrage, avant le premier écran (voir prepareDemoData).
      skipHydration: true,
    },
  ),
);
