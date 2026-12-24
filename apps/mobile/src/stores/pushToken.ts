import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface PushTokenState {
  /** L'adresse de ce téléphone chez Expo, si le serveur l'a enregistrée pour le compte connecté. */
  token: string | null;
  setToken(token: string | null): void;
}

/** Gardée dans le téléphone : il faut encore la connaître pour la retirer à la déconnexion. */
export const usePushTokenStore = create<PushTokenState>()(
  persist((set) => ({ token: null, setToken: (token) => set({ token }) }), {
    name: 'wenzee:push-token',
    storage: createJSONStorage(() => AsyncStorage),
    // Relue au démarrage avec la session (voir prepareDemoData).
    skipHydration: true,
  }),
);
