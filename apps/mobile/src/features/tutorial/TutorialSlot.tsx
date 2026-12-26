import { useMarkTutorialSeen } from '@afro/common';
import { usePathname } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { FullScreenModal } from '@/components/FullScreenModal';
import { useSessionStore } from '@/stores/session';
import { useTutorialStore } from '@/stores/tutorial';
import { TutorialScreen } from './TutorialScreen';
import { opensTutorial, skipsTutorial } from './tutorialPages';

/**
 * Le tutoriel de bienvenue, comme sur le site, monté une fois à la racine (app/_layout.tsx). Il s'ouvre :
 * - tout seul, une fois, pour un compte neuf (`user.tutorialPending`), sur un écran d'arrivée ;
 * - à la demande, avec « Revoir le tutoriel » dans « Mon compte » (`useTutorialStore`).
 * « Vu » est retenu dans le compte : vu sur le site, il ne revient pas dans l'app, et inversement.
 */
export function TutorialSlot() {
  const user = useSessionStore((s) => s.user);
  const replaying = useTutorialStore((s) => s.replaying);
  const stopReplay = useTutorialStore((s) => s.stopReplay);
  const { mutate: markSeen } = useMarkTutorialSeen();
  const pathname = usePathname();
  // Fermé tout de suite, sans attendre le serveur (ni une réponse « mon compte » partie avant la fermeture).
  const [closedFor, setClosedFor] = useState<string | null>(null);

  const userId = user?.id;
  const pending = !!user && !user.isAdmin && user.tutorialPending === true && closedFor !== userId;

  const saveSeen = useCallback(() => {
    const { user: current, setUser } = useSessionStore.getState();
    if (current && current.id === userId) setUser({ ...current, tutorialPending: false });
    markSeen();
  }, [userId, markSeen]);

  const skipped = pending && skipsTutorial(pathname);
  useEffect(() => {
    if (skipped) saveSeen();
  }, [skipped, saveSeen]);

  function close() {
    if (replaying) return stopReplay();
    setClosedFor(userId ?? null);
    saveSeen();
  }

  if (!user) return null;
  return (
    <FullScreenModal
      visible={replaying || (pending && opensTutorial(pathname))}
      onClose={close}
      animationType="fade"
    >
      <TutorialScreen user={user} replay={replaying} onClose={close} />
    </FullScreenModal>
  );
}
