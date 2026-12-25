import { checklistReminder } from '@afro/common/rules';
import { describe, expect, it } from 'vitest';
import { renderNotificationEmail } from '../../../supabase/functions/_shared/emails/templates.ts';

const DAY = '2026-12-28';
const SITE = 'https://wenzee.test/';
type Task = { label: string; dueOn?: string };

const event = (eventType: string, eventDate: string, tasks: Task[], eventName = 'Ma fête') => ({
  eventId: `e-${eventType}`,
  eventName,
  eventType,
  eventDate,
  tasks,
});
const render = (...events: ReturnType<typeof event>[]) =>
  renderNotificationEmail(
    {
      id: 'n1',
      type: 'weekly_tasks',
      payload: { day: DAY, events },
      recipientEmail: 'awa@wenzee.test',
      recipientFirstName: 'Awa',
    },
    SITE,
  );

const TASKS: Task[] = [
  { label: 'Réserver le traiteur', dueOn: '2026-12-10' },
  { label: 'Réserver le DJ' },
  { label: 'Envoyer les invitations', dueOn: '2026-12-30' },
];

describe('l’e-mail du lundi', () => {
  it('un événement : ses tâches et le lien vers sa checklist', () => {
    const email = render(event('wedding', '2027-03-10', TASKS));
    expect(email.subject).toBe('Cette semaine : 3 choses pour ton mariage');
    expect(email.text).toContain('Bonjour Awa, le mariage est dans 72 jours. Voici ta semaine.');
    expect(email.text).toContain('- Réserver le traiteur (En retard, prévu avant le 10 déc.)');
    expect(email.html).toContain(
      'href="https://wenzee.test/evenements/e-wedding?onglet=checklist"',
    );
    expect(email.text).toContain('https://wenzee.test/espace/compte?rubrique=notifications');
  });

  it('dit la même chose que l’aperçu du site, pour chaque type d’événement', () => {
    const types = ['wedding', 'birthday', 'baptism', 'party', 'conference', 'other'] as const;
    const many = [...TASKS, ...TASKS, ...TASKS].sort((a, b) =>
      (a.dueOn ?? '2026-12-28').localeCompare(b.dueOn ?? '2026-12-28'),
    );
    for (const type of types) {
      for (const [date, tasks] of [
        ['2027-03-10', many],
        ['2026-12-29', TASKS],
        [DAY, TASKS.slice(0, 1)],
      ] as const) {
        const preview = checklistReminder(
          { type, date },
          {
            tasks: tasks.map(({ label, dueOn }, i) => ({
              id: `${i}`,
              label,
              ...(dueOn ? { dueOn } : { offset: '3m' }),
            })),
            facts: { budgetSet: false, guestListStarted: false, booked: [] },
          },
          DAY,
        )!;
        const email = render(event(type, date, [...tasks]));
        expect(email.subject).toBe(preview.subject);
        expect(email.text).toContain(`Bonjour Awa, ${preview.intro}`);
        expect(email.text).toContain(
          preview.tasks.map((t) => `- ${t.label} (${t.status})`).join('\n'),
        );
        expect(email.text.includes(`Et ${preview.hidden} autre`)).toBe(preview.hidden > 0);
      }
    }
  });

  it('plusieurs événements : un seul e-mail, une partie par événement', () => {
    const email = render(
      event('birthday', '2026-12-29', TASKS.slice(0, 1), '30 ans <b>de Kofi</b>'),
      event('wedding', '2027-03-10', TASKS),
    );
    expect(email.subject).toBe('Cette semaine : 4 choses pour tes 2 événements');
    expect(email.text).toContain('30 ans <b>de Kofi</b>, demain');
    expect(email.text).toContain('Ma fête, dans 72 jours');
    expect(email.html).toContain('30 ans &lt;b&gt;de Kofi&lt;/b&gt;, demain');
    expect(email.html).toContain('href="https://wenzee.test/evenements"');
  });
});
