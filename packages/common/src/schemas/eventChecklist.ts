import { z } from 'zod';
import { idSchema, isoDateSchema, slugSchema, text } from './common';

/**
 * La checklist d'un événement (onglet « Checklist », 25/12/2026) : les tâches à faire avant le jour J.
 *
 * Ce qui est ENREGISTRÉ : les tâches et ce que le client a coché lui-même. Ce qui est CALCULÉ
 * (`summarizeEventChecklist`) : les tâches cochées toutes seules (« Réserver le traiteur » dès qu'un traiteur
 * est réservé), le retard, la progression. Si la réservation est annulée, la tâche se décoche donc seule.
 *
 * Privée à l'organisateur, comme le budget.
 */

/** Les messages d'erreur des formulaires (tutoiement, comme tous les schémas). */
export const eventChecklistMessages = {
  labelRequired: 'Indique ce qu’il faut faire',
  dateRequired: 'Choisis une date',
} as const;

/** Garde-fou : une liste que l'on lit en entier. */
export const EVENT_TASKS_MAX = 100;

/** Le délai conseillé avant l'événement : « 3m » = 3 mois avant, « 2w » = 2 semaines avant. */
export const taskOffsetSchema = z.string().regex(/^[1-9]\d?[mw]$/);

export const eventTaskSchema = z.object({
  id: idSchema,
  label: z.string().min(1),
  /** À faire avant cette date. Absente : « Dès que possible » (avec un délai) ou « Sans date » (sans délai). */
  dueOn: isoDateSchema.optional(),
  /** Présent tant que la date vient de la liste proposée ; retiré quand le client choisit la sienne. */
  offset: taskOffsetSchema.optional(),
  /** La tâche de la liste proposée d'où elle vient (`CHECKLIST_TASKS`) ; absente si le client l'a créée. */
  templateKey: slugSchema.optional(),
  /** Qui s'en occupe, en texte libre. */
  assignee: z.string().min(1).optional(),
  /** Le choix du client, qui l'emporte ; absent : non faite, ou cochée toute seule par un fait. */
  done: z.boolean().optional(),
});

/** Les faits de l'événement qui cochent des tâches toutes seules, lus par le serveur. */
export const eventChecklistFactsSchema = z.object({
  budgetSet: z.boolean(),
  guestListStarted: z.boolean(),
  /** Les prestataires réservés (hors réservations annulées), avec les slugs de leurs catégories. */
  booked: z.array(
    z.object({ providerName: z.string().min(1), categorySlugs: z.array(z.string().min(1)) }),
  ),
});

/** Tout ce que l'onglet « Checklist » lit en une fois ; chaque action renvoie la version à jour. */
export const eventChecklistSchema = z.object({
  /** `false` : le client n'a pas encore choisi entre la liste proposée et une liste vide. */
  started: z.boolean(),
  tasks: z.array(eventTaskSchema),
  facts: eventChecklistFactsSchema,
});

/** Ajouter ou modifier une tâche. Modifier remplace tout, sauf la case à cocher. */
export const eventTaskInputSchema = z.object({
  label: text(1, 120, eventChecklistMessages.labelRequired),
  dueOn: z.iso.date({ error: eventChecklistMessages.dateRequired }).optional(),
  offset: taskOffsetSchema.optional(),
  templateKey: slugSchema.max(40).optional(),
  assignee: text(1, 60, '').optional(),
});

/** Commencer la checklist : les tâches de `buildChecklist`, ou aucune (« Partir d'une liste vide »). */
export const startEventChecklistInputSchema = z.object({
  tasks: z.array(eventTaskInputSchema).max(EVENT_TASKS_MAX, `${EVENT_TASKS_MAX} tâches maximum`),
});

/**
 * Décaler des tâches quand la date de l'événement change (`planTaskShift`). `dueOn: null` : « Dès que possible ».
 * Seules les tâches qui suivent la date de l'événement (avec un délai conseillé) bougent.
 */
export const moveEventTasksInputSchema = z.object({
  moves: z
    .array(z.object({ taskId: idSchema, dueOn: isoDateSchema.nullable() }))
    .min(1)
    .max(EVENT_TASKS_MAX),
});

/** Cocher ou décocher ; `null` : rendre la main au calcul (voir `taskDoneChoice`). */
export const setEventTaskDoneInputSchema = z.object({ done: z.boolean().nullable() });
