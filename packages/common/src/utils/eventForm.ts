import { valeursFr } from '../i18n/valeurs';
import { budgetRangeFromAmount } from '../rules/event';
import { eventInputSchema, eventMessages } from '../schemas/event';
import type { EventBudget, EventInput, PlannedEvent } from '../types';
import { centsToEuros, eurosToCents } from './money';

/*
 * Le parcours du planificateur d'événements (création ET modification), partagé par le site et l'app :
 * 5 étapes (Type, Date et lieu, Invités, Budget, Prestations), puis un récapitulatif. Les champs sont du texte (comme dans un champ de saisie) ; `toEventInput`
 * les convertit pour l'API. Les messages sont ceux du schéma (traduits dans l'app via errorKeyOf).
 */

/** Les champs du formulaire, en texte. */
export interface EventDraft {
  type: string;
  name: string;
  date: string;
  city: string;
  postalCode: string;
  guestCount: string;
  budget: string;
  description: string;
  /**
   * Budget exact en euros, en texte ; '' = « Je ne sais pas encore ».
   */
  budgetAmount?: string;
  /** Les familles de prestataires souhaitées (ids des groupes). */
  desiredGroups?: string[];
}

export const emptyEventDraft = (): EventDraft => ({
  type: '',
  name: '',
  date: '',
  city: '',
  postalCode: '',
  guestCount: '',
  budget: '',
  description: '',
});

/** Un événement existant, prêt à être modifié. */
export function draftFromEvent(event: PlannedEvent): EventDraft {
  return {
    type: event.type,
    name: event.name,
    date: event.date,
    city: event.city,
    postalCode: event.postalCode,
    guestCount: String(event.guestCount),
    budget: event.budget ?? '',
    description: event.description,
  };
}

/** Le brouillon converti pour l'API (nombre d'invités en nombre, champs vides retirés). */
export function toEventInput(draft: EventDraft): EventInput {
  return {
    type: draft.type as EventInput['type'],
    name: draft.name.trim(),
    date: draft.date,
    city: draft.city.trim(),
    postalCode: draft.postalCode.trim(),
    guestCount: draft.guestCount.trim() === '' ? Number.NaN : Number(draft.guestCount),
    ...(draft.budget && { budget: draft.budget as EventInput['budget'] }),
    description: draft.description.trim(),
    ...(sendsBudgetAmount(draft) && { budgetAmount: draftBudgetAmount(draft.budgetAmount ?? '') }),
    ...(draft.desiredGroups !== undefined && { desiredGroups: draft.desiredGroups }),
  };
}

/**
 * Le montant part avec le brouillon du parcours, sauf pour un ancien événement qui n'a qu'une
 * fourchette (`budget`) et pas de montant : tant que l'étape Budget n'est pas touchée (le site vide
 * alors `budget`), on garde sa fourchette au lieu de l'effacer.
 */
const sendsBudgetAmount = (draft: EventDraft) =>
  draft.budgetAmount !== undefined && !(draft.budgetAmount.trim() === '' && draft.budget !== '');

/** Le montant du brouillon (euros, en texte) → centimes ; '' → null (« Je ne sais pas encore ») ; NaN si invalide. */
export function draftBudgetAmount(text: string): number | null {
  const clean = text.replace(/[\s\u202f\u00a0€]/g, '');
  if (clean === '') return null;
  return eurosToCents(clean) ?? Number.NaN;
}

/** Les champs de chacune des 5 étapes du parcours. */
export const EVENT_FLOW_STEP_FIELDS = [
  ['type'],
  ['name', 'date', 'city', 'postalCode'],
  ['guestCount'],
  ['budgetAmount'],
  ['desiredGroups'],
] as const;

export const EVENT_FLOW_STEPS = EVENT_FLOW_STEP_FIELDS.length;

export type EventFlowField = (typeof EVENT_FLOW_STEP_FIELDS)[number][number];
export type EventFlowErrors = Partial<Record<EventFlowField, string>>;

/** Le compteur d'invités : raccourcis (le dernier = « 300 et + »), pas des boutons − / +, maximum. */
export const GUEST_SHORTCUTS = [30, 50, 100, 150, 200, 300];
export const GUEST_STEP = 10;
export const GUEST_MAX = 5000;

/** Le curseur du budget (en euros) ; au-delà, la saisie au clavier (jusqu'à 100 000 €). */
export const BUDGET_SLIDER = { min: 500, max: 30_000, step: 500 };

/** Le montant du brouillon en centimes, s'il est valable (sinon null). */
export function draftCents(draft: EventDraft): number | null {
  const cents = draftBudgetAmount(draft.budgetAmount ?? '');
  return cents === null || Number.isNaN(cents) ? null : cents;
}

/** La fourchette vue par les prestataires : celle du montant, l'ancienne fourchette, ou « À définir ». */
export function draftBudgetRange(draft: EventDraft): EventBudget {
  const cents = draftCents(draft);
  if (cents !== null) return budgetRangeFromAmount(cents);
  return (draft.budget || 'undecided') as EventBudget;
}

/** Un brouillon vide du parcours (budget et prestations remplis plus tard, selon le type). */
export const emptyEventFlowDraft = (): EventDraft => ({
  ...emptyEventDraft(),
  budgetAmount: '',
  desiredGroups: [],
});

/** Un événement existant, prêt à être modifié dans le parcours (montant et prestations compris). */
export function flowDraftFromEvent(event: PlannedEvent): EventDraft {
  const legacyRange = event.budgetAmount == null && event.budget && event.budget !== 'undecided';
  return {
    ...draftFromEvent(event),
    budget: legacyRange ? (event.budget ?? '') : '',
    budgetAmount: event.budgetAmount == null ? '' : centsToEuros(event.budgetAmount),
    desiredGroups: [...event.desiredGroups],
  };
}

/** Le nom proposé quand on choisit un type (« Mon mariage », « Ma soirée »…), modifiable. */
export const SUGGESTED_EVENT_NAMES: Record<PlannedEvent['type'], string> =
  valeursFr.plannedEventNames;

/**
 * Valide une étape (1 à 5) du parcours, avec le schéma partagé (mêmes messages que l'API).
 * `today` pour refuser une date passée, sauf `keepDate` (la date d'origine d'un événement modifié, comme l'API).
 * Renvoie le premier message de chaque champ en erreur.
 */
export function validateEventFlowStep(
  step: number,
  draft: EventDraft,
  today: string,
  keepDate?: string,
): EventFlowErrors {
  const fields = EVENT_FLOW_STEP_FIELDS[step - 1] ?? [];
  const mask = Object.fromEntries(fields.map((f) => [f, true])) as Record<EventFlowField, true>;
  const input = toEventInput({ budgetAmount: '', desiredGroups: [], ...draft });
  const result = eventInputSchema.pick(mask).safeParse(input);
  const errors: EventFlowErrors = {};
  if (!result.success) {
    for (const issue of result.error.issues) {
      const field = issue.path[0] as EventFlowField;
      errors[field] ??= issue.message;
    }
  }
  if (step === 2 && !errors.date && draft.date && draft.date < today && draft.date !== keepDate) {
    errors.date = eventMessages.dateInPast;
  }
  return errors;
}
