import type { GettingStartedStepId } from '@afro/common';
import { CalendarDays, CalendarPlus, Eye, FileText, Heart, Store, UserRound } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

/** Ce que le site montre pour une étape de la carte « Premiers pas » (les règles sont dans `@afro/common`). */
interface StepView {
  title: string;
  text: string;
  icon: LucideIcon;
  action?: { label: string; to: string };
}

const PAGE: Pick<StepView, 'title' | 'text' | 'icon'> = {
  title: 'Compléter ta page',
  text: '8 petites étapes, environ 10 minutes.',
  icon: Store,
};

export const STEP_VIEWS: Record<GettingStartedStepId, StepView> = {
  account: { title: 'Créer ton compte', text: '', icon: UserRound },
  event: {
    title: 'Créer ton événement',
    text: 'La date, la ville et le nombre d’invités.',
    icon: CalendarPlus,
    action: { label: 'Créer', to: '/evenements/nouveau' },
  },
  favorite: {
    title: 'Garder un prestataire en favori',
    text: 'Touche le cœur sur sa photo.',
    icon: Heart,
    action: { label: 'Chercher', to: '/recherche' },
  },
  quote: {
    title: 'Demander ton premier devis',
    text: 'Gratuit et sans engagement.',
    icon: FileText,
    action: { label: 'Mes favoris', to: '/favoris' },
  },
  pageStart: { ...PAGE, action: { label: 'Commencer', to: '/pro/onboarding' } },
  pageContinue: { ...PAGE, action: { label: 'Continuer', to: '/pro/onboarding' } },
  pageFix: {
    title: 'Corriger ta page',
    text: 'Notre équipe a demandé quelques corrections avant de la publier.',
    icon: Store,
    action: { label: 'Voir', to: '/pro/onboarding' },
  },
  review: {
    title: 'Relecture par notre équipe',
    text: 'En général sous 48 h. Tu n’as rien à faire.',
    icon: Eye,
  },
  reviewing: {
    title: 'Relecture par notre équipe',
    text: 'C’est en cours, en général sous 48 h. Tu n’as rien à faire.',
    icon: Eye,
  },
  agenda: {
    title: 'Bloquer tes jours indisponibles',
    text: 'Les clients verront quand tu es libre.',
    icon: CalendarDays,
    action: { label: 'Agenda', to: '/pro/agenda' },
  },
};
