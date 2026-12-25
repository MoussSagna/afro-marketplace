import { z } from 'zod';
import { eventChecklistMessages, eventTaskInputSchema } from '../schemas/eventChecklist';
import type { EventTask, EventTaskInput } from '../types';
import { addDays, addMonths, parseIsoDate } from './dates';

/*
 * Le formulaire « Ajouter une tâche » de l'onglet « Checklist », tel que le client le remplit, et sa traduction
 * pour l'API. Partagé par le site et, plus tard, l'app.
 */

/** Pour quand : dimanche, dans un mois, une date choisie, ou sans date. */
export type TaskWhen = 'week' | 'month' | 'date' | 'none';

export interface TaskFormValues {
  label: string;
  when: TaskWhen;
  /** Seulement avec `when: 'date'`. */
  dueOn: string;
  /** Qui s'en occupe (facultatif). */
  assignee: string;
}

export function initialTaskForm(task?: EventTask): TaskFormValues {
  return {
    label: task?.label ?? '',
    when: task?.dueOn ? 'date' : 'none',
    dueOn: task?.dueOn ?? '',
    assignee: task?.assignee ?? '',
  };
}

/** Le dimanche de cette semaine (aujourd'hui, si on est dimanche). */
const endOfWeek = (today: string) => addDays(today, (7 - parseIsoDate(today).getUTCDay()) % 7);

/**
 * Vérifie le formulaire et le traduit pour l'API. `task` : la tâche modifiée. Son délai conseillé n'est gardé que
 * si sa date ne change pas : une date choisie par le client ne bougera plus toute seule.
 */
export function taskFormSchema(today: string, task?: EventTask) {
  return z
    .object({
      label: z.string(),
      when: z.enum(['week', 'month', 'date', 'none']),
      dueOn: z.string(),
      assignee: z.string(),
    })
    .transform((form, context): EventTaskInput => {
      const dueOn = {
        week: endOfWeek(today),
        month: addMonths(today, 1),
        date: form.dueOn,
        none: undefined,
      }[form.when];
      if (dueOn === '') {
        context.addIssue({
          code: 'custom',
          message: eventChecklistMessages.dateRequired,
          path: ['dueOn'],
        });
      }
      const parsed = eventTaskInputSchema.safeParse({
        label: form.label,
        ...(dueOn && { dueOn }),
        ...(task?.offset && dueOn === task.dueOn && { offset: task.offset }),
        ...(task?.templateKey && { templateKey: task.templateKey }),
        ...(form.assignee.trim() && { assignee: form.assignee }),
      });
      if (parsed.success) return parsed.data;
      for (const { message, path } of parsed.error.issues) {
        context.addIssue({ code: 'custom', message, path });
      }
      return z.NEVER;
    });
}
