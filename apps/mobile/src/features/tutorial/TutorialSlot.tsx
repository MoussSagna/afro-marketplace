import { useMarkTutorialSeen } from '@afro/common';
import { usePathname } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { FullScreenModal } from '@/components/FullScreenModal';
import { useSessionStore } from '@/stores/session';
import { useTutorialStore } from '@/stores/tutorial';
import { useSplashDone } from '../splash/SplashGate';
import { TutorialScreen } from './TutorialScreen';
import { opensTutorial, skipsTutorial } from './tutorialPages';

/**
 * L'onboarding, monté une fois à la racine (app/_layout.tsx). Il s'ouvre, sur un écran d'arrivée :
 * - au premier lancement de l'app, sans compte : une seule fois par téléphone ;
 * - pour un compte neuf (`user.tutorialPending`). Un client qui vient de le voir sans compte ne le revoit pas ;
 *   un prestataire voit le sien ;
 * - à la demande, avec « Revoir le tutoriel » dans « Mon compte » (`useTutorialStore`).
 * Pour un compte, « vu » est retenu dans le compte : vu sur le site, il ne revient pas dans l'app, et inversement.
 */
export function TutorialSlot() {
  const user = useSessionStore((s) => s.user);
  const { seenOnPhone, markSeenOnPhone, replaying, stopReplay } = useTutorialStore();
  const { mutate: markSeen } = useMarkTutorialSeen();
  const pathname = usePathname();
  // Sinon la fenêtre recouvrirait l'animation du logo au démarrage.
  const splashDone = useSplashDone();
  // Fermé tout de suite, sans attendre le serveur (ni une réponse « mon compte » partie avant la fermeture).
  const [closedFor, setClosedFor] = useState<string | null>(null);

  const userId = user?.id;
  const accountPending =
    !!user && !user.isAdmin && user.tutorialPending === true && closedFor !== userId;

  const saveSeen = useCallback(() => {
    const { user: current, setUser } = useSessionStore.getState();
    if (current && current.id === userId) setUser({ ...current, tutorialPending: false });
    markSeen();
  }, [userId, markSeen]);

  const skipped =
    accountPending && (skipsTutorial(pathname) || (seenOnPhone && user.accountType === 'client'));
  useEffect(() => {
    if (skipped) saveSeen();
  }, [skipped, saveSeen]);

  // Une personne qui a déjà un compte n'est plus nouvelle : rien à lui montrer quand elle se déconnecte.
  const known = !!user && !accountPending && !seenOnPhone;
  useEffect(() => {
    if (known) markSeenOnPhone();
  }, [known, markSeenOnPhone]);

  function close() {
    if (replaying) return stopReplay();
    markSeenOnPhone();
    if (!user) return;
    setClosedFor(user.id);
    saveSeen();
  }

  const pending = user ? accountPending && !skipped : !seenOnPhone;
  return (
    <FullScreenModal
      visible={(replaying && !!user) || (splashDone && pending && opensTutorial(pathname))}
      onClose={close}
      animationType="fade"
    >
      <TutorialScreen user={user} replay={replaying} onClose={close} />
    </FullScreenModal>
  );
}
