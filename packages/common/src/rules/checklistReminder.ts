import type { EventChecklist, NotificationPrefs, PlannedEvent, PlannedEventType } from '../types';
import { addDays, daysBetween, parseIsoDate } from '../utils/dates';
import { summarizeEventChecklist, type ChecklistItem } from './eventChecklist';

/*
 * Le rappel du lundi : un seul e-mail par semaine, à 8 h, avec ce qui est à faire. Ici, l'aperçu montré sur le site. Le
 * vrai e-mail est préparé par la base (queue_weekly_task_emails) et écrit par l'Edge Function
 * (supabase/functions/_shared/emails/weekly.ts) ; packages/edge-functions vérifie que les deux disent la même chose.
 */

/** Combien de tâches l'e-mail montre par événement ; les autres sont comptées. */
export const REMINDER_TASKS_SHOWN = 5;

/** Le rappel est allumé tant que le client ne l'a pas coupé. */
export const wantsChecklistReminder = (prefs: Pick<NotificationPrefs, 'checklist'>): boolean =>
  prefs.checklist?.email ?? true;

/** Allume ou coupe le rappel (e-mail seulement : pas encore de notification sur le téléphone, ni de SMS). */
export const setChecklistReminder = (prefs: NotificationPrefs, on: boolean): NotificationPrefs => ({
  ...prefs,
  checklist: { email: on, push: false, sms: false },
});

/** Le lundi qui suit `today` (un lundi : celui d'après). */
export function nextReminderDay(today: string): string {
  const weekday = parseIsoDate(today).getUTCDay();
  return addDays(today, (8 - weekday) % 7 || 7);
}

const EVENT_WORDS: Record<PlannedEventType, { yours: string; the: string }> = {
  wedding: { yours: 'ton mariage', the: 'le mariage' },
  birthday: { yours: 'ton anniversaire', the: 'l’anniversaire' },
  baptism: { yours: 'ton baptême', the: 'le baptême' },
  party: { yours: 'ta soirée', the: 'la soirée' },
  conference: { yours: 'ta conférence', the: 'la conférence' },
  other: { yours: 'ton événement', the: 'l’événement' },
};

const dayMonth = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});

export interface ChecklistReminder {
  subject: string;
  /** « Le mariage est dans 72 jours. », après « Bonjour … ». */
  intro: string;
  tasks: { id: string; label: string; status: string; late: boolean }[];
  /** Les tâches en plus de celles montrées. */
  hidden: number;
}

function reminderStatus({ task, timing }: ChecklistItem): string {
  if (!task.dueOn) return 'Dès que possible';
  const date = dayMonth.format(parseIsoDate(task.dueOn));
  return timing === 'late' ? `En retard, prévu avant le ${date}` : `Avant le ${date}`;
}

/** Ce que dira l'e-mail du lundi `day` pour cet événement ; `null` : rien à faire, donc pas d'e-mail. */
export function checklistReminder(
  event: Pick<PlannedEvent, 'type' | 'date'>,
  checklist: Pick<EventChecklist, 'tasks' | 'facts'>,
  day: string,
): ChecklistReminder | null {
  const daysLeft = daysBetween(day, event.date);
  const { todo, urgent } = summarizeEventChecklist(checklist, day);
  if (daysLeft < 0 || urgent === 0) return null;
  const words = EVENT_WORDS[event.type];
  const when =
    daysLeft === 0 ? 'aujourd’hui' : daysLeft === 1 ? 'demain' : `dans ${daysLeft} jours`;
  // `todo` est trié : ce qui presse est au début.
  const shown = todo.slice(0, Math.min(urgent, REMINDER_TASKS_SHOWN));
  return {
    subject: `Cette semaine : ${urgent} chose${urgent > 1 ? 's' : ''} pour ${words.yours}`,
    intro: `${words.the} est ${when}. Voici ta semaine.`,
    tasks: shown.map((item) => ({
      id: item.task.id,
      label: item.task.label,
      status: reminderStatus(item),
      late: item.timing === 'late',
    })),
    hidden: urgent - shown.length,
  };
}
