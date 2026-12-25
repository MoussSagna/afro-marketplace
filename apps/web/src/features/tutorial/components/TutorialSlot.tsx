import { useMarkTutorialSeen } from '@afro/common';
import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import { useSessionStore } from '@/stores/session';
import { useTutorialStore } from '@/stores/tutorial';
import { opensTutorial, skipsTutorial } from '../lib/tutorialPages';

const TutorialDialog = lazy(() =>
  import('./TutorialDialog').then((module) => ({ default: module.TutorialDialog })),
);

/**
 * Le tutoriel de bienvenue (25/12/2026), monté une seule fois dans `RootRoute`. Il s'ouvre :
 * - tout seul, une fois, pour un compte neuf (`user.tutorialPending`), sur une page d'arrivée ;
 * - à la demande, avec « Revoir le tutoriel » dans « Mon compte » (`useTutorialStore`).
 * « Vu » est retenu dans le compte : il ne revient pas sur un autre appareil. Le code des fenêtres n'est
 * téléchargé que si elles s'ouvrent.
 */
export function TutorialSlot() {
  const user = useSessionStore((state) => state.user);
  const replaying = useTutorialStore((state) => state.replaying);
  const stopReplay = useTutorialStore((state) => state.stopReplay);
  const { mutate: markSeen } = useMarkTutorialSeen();
  const { pathname } = useLocation();
  // Fermé tout de suite, sans attendre le serveur (ni une réponse « mon compte » partie avant la fermeture).
  const [closedFor, setClosedFor] = useState<string | null>(null);

  const userId = user?.id;
  const pending = !!user && !user.isAdmin && user.tutorialPending === true && closedFor !== userId;

  const saveSeen = useCallback(() => {
    const { user: current, setUser } = useSessionStore.getState();
    // Avant la réponse du serveur : le tableau de bord pro s'en sert dès « Plus tard ».
    if (current && current.id === userId) setUser({ ...current, tutorialPending: false });
    markSeen();
  }, [userId, markSeen]);

  const skipped = pending && skipsTutorial(pathname);
  useEffect(() => {
    if (skipped) saveSeen();
  }, [skipped, saveSeen]);

  function close() {
    setClosedFor(userId ?? null);
    saveSeen();
  }

  if (!user) return null;
  if (replaying) {
    return (
      <Suspense fallback={null}>
        <TutorialDialog key="replay" user={user} replay onClose={stopReplay} />
      </Suspense>
    );
  }
  if (!pending || !opensTutorial(pathname)) return null;
  return (
    <Suspense fallback={null}>
      <TutorialDialog key="first" user={user} onClose={close} />
    </Suspense>
  );
}
