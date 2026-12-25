import type { AccountType } from '@afro/common';
import type { ComponentType } from 'react';
import {
  AgendaIllustration,
  EventIllustration,
  ProviderPageIllustration,
  QuoteIllustration,
  RequestIllustration,
  SearchIllustration,
} from '../components/illustrations';

interface TutorialStep {
  title: string;
  text: string;
  Illustration: ComponentType;
}

/** Un bouton de la dernière fenêtre : son texte et la page qu'il ouvre. */
interface TutorialAction {
  label: string;
  to: string;
}

interface Tutorial {
  steps: readonly TutorialStep[];
  primary: TutorialAction;
  secondary: TutorialAction;
}

/** Les trois fenêtres du tutoriel, selon le type de compte (maquette validée le 25/12/2026). */
export const TUTORIALS: Record<AccountType, Tutorial> = {
  client: {
    steps: [
      {
        title: 'Trouve le bon prestataire',
        text: 'Cherche par prestation, par ville et par date. Touche le cœur pour garder ceux qui te plaisent.',
        Illustration: SearchIllustration,
      },
      {
        // Espaces insécables : « Demande un devis, » reste sur une ligne.
        title: 'Demande\u00a0un\u00a0devis, c’est\u00a0gratuit',
        text: 'Décris ton événement, le prestataire te répond avec un prix. Tu discutes, tu compares, et rien n’est réservé sans ton accord.',
        Illustration: QuoteIllustration,
      },
      {
        title: 'Organise tout au même endroit',
        text: 'Crée ton événement : checklist, budget, invités et devis y sont réunis.',
        Illustration: EventIllustration,
      },
    ],
    primary: { label: 'Créer mon événement', to: '/evenements/nouveau' },
    secondary: { label: 'Voir les prestataires', to: '/' },
  },
  provider: {
    steps: [
      {
        title: 'Crée ta page en 10 minutes',
        text: 'Tes photos, tes prix, ta zone. Notre équipe la relit, en général sous 48 h, puis elle est en ligne.',
        Illustration: ProviderPageIllustration,
      },
      {
        title: 'Réponds avec un devis',
        text: 'Tu reçois la date, le lieu, le nombre d’invités et le budget. Tu proposes ton prix, le client accepte ou te pose une question.',
        Illustration: RequestIllustration,
      },
      {
        title: 'Garde la main sur ton agenda',
        text: 'Une réservation s’ajoute toute seule. Bloque les jours où tu n’es pas libre, les clients le verront.',
        Illustration: AgendaIllustration,
      },
    ],
    primary: { label: 'Créer ma page', to: '/pro/onboarding' },
    secondary: { label: 'Plus tard', to: '/pro' },
  },
};
