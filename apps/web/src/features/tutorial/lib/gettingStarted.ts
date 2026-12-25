import type { ProviderStatus } from '@afro/common';
import { CalendarDays, CalendarPlus, Eye, FileText, Heart, Store, UserRound } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

/** Une étape de la carte « Premiers pas ». Elle est cochée par un fait, jamais à la main. */
export interface GettingStartedStep {
  title: string;
  text: string;
  icon: LucideIcon;
  done: boolean;
  /** Absent : rien à faire soi-même (relecture), ou pas encore le moment. */
  action?: { label: string; to: string };
}

const ACCOUNT_STEP: GettingStartedStep = {
  title: 'Créer ton compte',
  text: '',
  icon: UserRound,
  done: true,
};

/** Client : créer un événement, garder un prestataire, demander un devis. */
export function clientSteps(facts: {
  hasEvent: boolean;
  hasFavorite: boolean;
  hasRequest: boolean;
}): GettingStartedStep[] {
  return [
    ACCOUNT_STEP,
    {
      title: 'Créer ton événement',
      text: 'La date, la ville et le nombre d’invités.',
      icon: CalendarPlus,
      done: facts.hasEvent,
      action: { label: 'Créer', to: '/evenements/nouveau' },
    },
    {
      title: 'Garder un prestataire en favori',
      text: 'Touche le cœur sur sa photo.',
      icon: Heart,
      done: facts.hasFavorite,
      action: { label: 'Chercher', to: '/recherche' },
    },
    {
      title: 'Demander ton premier devis',
      text: 'Gratuit et sans engagement.',
      icon: FileText,
      done: facts.hasRequest,
      // Le devis se demande depuis la page d'un prestataire : d'abord ses favoris, s'il en a.
      ...(facts.hasFavorite && { action: { label: 'Mes favoris', to: '/favoris' } }),
    },
  ];
}

/**
 * Prestataire : compléter sa page, attendre la relecture, bloquer ses jours. `null` si le profil est en pause,
 * refusé ou suspendu : ce n'est plus un démarrage, le tableau de bord a son propre message.
 */
export function providerSteps(facts: {
  /** `undefined` : il n'a pas encore commencé sa page (« Plus tard » dans le tutoriel). */
  status: ProviderStatus | undefined;
  hasBlockedDate: boolean;
}): GettingStartedStep[] | null {
  const { status } = facts;
  if (status === 'paused' || status === 'rejected' || status === 'suspended') return null;
  const corrections = status === 'changes_requested';
  return [
    ACCOUNT_STEP,
    {
      title: corrections ? 'Corriger ta page' : 'Compléter ta page',
      text: corrections
        ? 'Notre équipe a demandé quelques corrections avant de la publier.'
        : '8 petites étapes, environ 10 minutes.',
      icon: Store,
      done: status === 'pending_review' || status === 'published',
      action: {
        label: !status ? 'Commencer' : corrections ? 'Voir' : 'Continuer',
        to: '/pro/onboarding',
      },
    },
    {
      title: 'Relecture par notre équipe',
      text:
        status === 'pending_review'
          ? 'C’est en cours, en général sous 48 h. Tu n’as rien à faire.'
          : 'En général sous 48 h. Tu n’as rien à faire.',
      icon: Eye,
      done: status === 'published',
    },
    {
      title: 'Bloquer tes jours indisponibles',
      text: 'Les clients verront quand tu es libre.',
      icon: CalendarDays,
      done: facts.hasBlockedDate,
      // L'agenda n'existe qu'avec une page commencée.
      ...(status && { action: { label: 'Agenda', to: '/pro/agenda' } }),
    },
  ];
}
