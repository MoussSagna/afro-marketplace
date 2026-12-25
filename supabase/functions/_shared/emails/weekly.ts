/*
 * L'e-mail du lundi (checklist d'un événement, 25/12/2026) : ce qui est à faire cette semaine, pour tous les événements à
 * venir du client. Le contenu vient de queue_weekly_task_emails (20261231100000_rappel_lundi.sql).
 * Pour un seul événement, mêmes phrases que l'aperçu du site (checklistReminder de @afro/common) : un test le vérifie.
 */

import { daysBetween, formatDayMonth } from './format.ts';
import type { EmailLayout } from './layout.ts';

/** Combien de tâches on montre par événement ; les autres sont comptées. */
const TASKS_SHOWN = 5;

const EVENT_WORDS: Record<string, { yours: string; the: string }> = {
  wedding: { yours: 'ton mariage', the: 'le mariage' },
  birthday: { yours: 'ton anniversaire', the: 'l’anniversaire' },
  baptism: { yours: 'ton baptême', the: 'le baptême' },
  party: { yours: 'ta soirée', the: 'la soirée' },
  conference: { yours: 'ta conférence', the: 'la conférence' },
};
const OTHER_EVENT = { yours: 'ton événement', the: 'l’événement' };

type WeeklyEvent = {
  eventId: string;
  eventName: string;
  eventType: string;
  eventDate: string;
  tasks: { label: string; dueOn?: string }[];
};

const plural = (count: number, one: string) => `${count} ${one}${count > 1 ? 's' : ''}`;

function whenLabel(day: string, eventDate: string): string {
  const days = daysBetween(day, eventDate);
  return days === 0 ? 'aujourd’hui' : days === 1 ? 'demain' : `dans ${days} jours`;
}

function taskList(
  { tasks }: WeeklyEvent,
  day: string,
  title?: string,
): NonNullable<EmailLayout['taskLists']>[number] {
  const hidden = tasks.length - TASKS_SHOWN;
  return {
    title,
    tasks: tasks.slice(0, TASKS_SHOWN).map(({ label, dueOn }) => {
      const late = dueOn !== undefined && dueOn < day;
      const date = dueOn && formatDayMonth(dueOn);
      const status = !date
        ? 'Dès que possible'
        : late
          ? `En retard, prévu avant le ${date}`
          : `Avant le ${date}`;
      return { label, status, late };
    }),
    more: hidden > 0 ? `Et ${plural(hidden, 'autre')} dans ta checklist.` : undefined,
  };
}

export function weeklyTasksEmail(options: {
  payload: Record<string, unknown>;
  hello: string;
  siteUrl: string;
  footer: EmailLayout['footer'];
}): { subject: string; layout: EmailLayout } {
  const { payload, hello, siteUrl, footer } = options;
  const day = payload.day as string;
  const events = payload.events as WeeklyEvent[];
  const count = events.reduce((sum, event) => sum + event.tasks.length, 0);
  const only = events.length === 1 ? events[0] : undefined;
  const words = (only && EVENT_WORDS[only.eventType]) ?? OTHER_EVENT;
  const target = only ? words.yours : `tes ${events.length} événements`;
  return {
    subject: `Cette semaine : ${plural(count, 'chose')} pour ${target}`,
    layout: {
      preheader: events[0]?.tasks[0]?.label ?? '',
      title: 'Ta semaine',
      intro: only
        ? `${hello}, ${words.the} est ${whenLabel(day, only.eventDate)}. Voici ta semaine.`
        : `${hello}, voici ta semaine.`,
      details: [],
      taskLists: events.map((event) =>
        taskList(
          event,
          day,
          only ? undefined : `${event.eventName}, ${whenLabel(day, event.eventDate)}`,
        ),
      ),
      cta: only
        ? {
            label: 'Ouvrir ma checklist',
            url: `${siteUrl}/evenements/${encodeURIComponent(only.eventId)}?onglet=checklist`,
          }
        : { label: 'Voir mes événements', url: `${siteUrl}/evenements` },
      footer,
    },
  };
}
