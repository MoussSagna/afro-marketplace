import type { ProfileRequirement } from '@afro/common';

/**
 * Les étapes de l'inscription d'un prestataire, dans l'ordre du site (`PROFILE_STEPS`). L'ordre et le nombre
 * comptent : `profile.onboardingStep` est enregistré en ligne, on peut commencer sur le site et finir ici.
 */
export const ONBOARDING_STEPS = [
  'identity',
  'categories',
  'area',
  'presentation',
  'offerings',
  'availability',
  'policy',
] as const;
export type OnboardingStep = (typeof ONBOARDING_STEPS)[number];

/** Le récapitulatif, après la dernière étape. */
export const SUMMARY_STEP = ONBOARDING_STEPS.length + 1;

/** L'étape où reprendre : celle enregistrée, ramenée entre 1 et le récapitulatif. */
export const resumeStep = (saved: number) => Math.min(Math.max(saved, 1), SUMMARY_STEP);

/** Ce qu'il faut pour publier (règle n° 2), et l'étape où le remplir. */
export const REQUIREMENT_STEPS: { requirement: ProfileRequirement; step: OnboardingStep }[] = [
  { requirement: 'category', step: 'categories' },
  { requirement: 'city', step: 'area' },
  { requirement: 'images', step: 'presentation' },
  { requirement: 'offering', step: 'offerings' },
];

/** Le numéro d'une étape, à partir de 1. */
export const stepNumber = (step: OnboardingStep) => ONBOARDING_STEPS.indexOf(step) + 1;
