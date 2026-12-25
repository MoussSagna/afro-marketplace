import { create } from 'zustand';

interface TutorialState {
  /** Vrai quand la personne a demandé à revoir le tutoriel (« Mon compte »). */
  replaying: boolean;
  replay(): void;
  stopReplay(): void;
}

/**
 * « Revoir le tutoriel » : ouvert depuis « Mon compte », affiché par `TutorialSlot` (monté dans `RootRoute`).
 * La première ouverture, elle, ne passe pas par ici : elle dépend du compte (`user.tutorialPending`).
 */
export const useTutorialStore = create<TutorialState>()((set) => ({
  replaying: false,
  replay: () => set({ replaying: true }),
  stopReplay: () => set({ replaying: false }),
}));
