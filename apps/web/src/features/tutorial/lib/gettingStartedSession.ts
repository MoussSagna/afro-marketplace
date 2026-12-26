import { useSessionStore } from '@/stores/session';

/** Un compte neuf qui n'a ni fini ni masqué ses premiers pas. */
export const useGettingStartedPending = () =>
  useSessionStore((state) => state.user?.gettingStartedPending === true);

/** La carte est partie : la session le retient sans attendre le serveur. */
export function hideGettingStarted() {
  const { user, setUser } = useSessionStore.getState();
  if (user) setUser({ ...user, gettingStartedPending: false });
}
