import type { ProviderStatus } from '../types';

/** Les étapes de la carte « Premiers pas ». Chaque app a ses textes, ses icônes et ses adresses pour chacune. */
export type GettingStartedStepId =
  | 'account'
  | 'event'
  | 'favorite'
  | 'quote'
  | 'pageStart'
  | 'pageContinue'
  | 'pageFix'
  | 'review'
  | 'reviewing'
  | 'agenda';

/** Une étape est cochée par un fait, jamais à la main. */
export interface GettingStartedStep {
  id: GettingStartedStepId;
  done: boolean;
  /** Faux : rien à faire soi-même (relecture), ou pas encore le moment. */
  canAct: boolean;
}

const ACCOUNT_STEP: GettingStartedStep = { id: 'account', done: true, canAct: false };

/** Client : créer un événement, garder un prestataire, demander un devis. */
export function clientSteps(facts: {
  hasEvent: boolean;
  hasFavorite: boolean;
  hasRequest: boolean;
}): GettingStartedStep[] {
  return [
    ACCOUNT_STEP,
    { id: 'event', done: facts.hasEvent, canAct: true },
    { id: 'favorite', done: facts.hasFavorite, canAct: true },
    // Le devis se demande depuis la page d'un prestataire : d'abord ses favoris, s'il en a.
    { id: 'quote', done: facts.hasRequest, canAct: facts.hasFavorite },
  ];
}

/**
 * Prestataire : compléter sa page, attendre la relecture, bloquer ses jours. `null` si le profil est en pause,
 * refusé ou suspendu : ce n'est plus un démarrage, le tableau de bord a son propre message.
 */
export function providerSteps(facts: {
  /** `undefined` : il n'a pas encore commencé sa page. */
  status: ProviderStatus | undefined;
  hasBlockedDate: boolean;
}): GettingStartedStep[] | null {
  const { status } = facts;
  if (status === 'paused' || status === 'rejected' || status === 'suspended') return null;
  return [
    ACCOUNT_STEP,
    {
      id: !status ? 'pageStart' : status === 'changes_requested' ? 'pageFix' : 'pageContinue',
      done: status === 'pending_review' || status === 'published',
      canAct: true,
    },
    {
      id: status === 'pending_review' ? 'reviewing' : 'review',
      done: status === 'published',
      canAct: false,
    },
    // L'agenda n'existe qu'avec une page commencée.
    { id: 'agenda', done: facts.hasBlockedDate, canAct: !!status },
  ];
}

/** L'étape à mettre en avant : la première à faire soi-même. */
export function nextStep(steps: GettingStartedStep[]): GettingStartedStep | undefined {
  return steps.find((step) => !step.done && step.canAct);
}
