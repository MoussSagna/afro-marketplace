import { describe, expect, it } from 'vitest';
import type { EventChecklist, EventTask, NotificationPrefs } from '../types';
import {
  checklistReminder,
  nextReminderDay,
  setChecklistReminder,
  wantsChecklistReminder,
} from './checklistReminder';

const DAY = '2026-12-28';
const wedding = { type: 'wedding', date: '2027-03-10' } as const;
const facts = { budgetSet: false, guestListStarted: false, booked: [] };
const list = (...tasks: Partial<EventTask>[]): Pick<EventChecklist, 'tasks' | 'facts'> => ({
  tasks: tasks.map((task, i) => ({ id: `t${i}`, label: `Tâche ${i}`, ...task })),
  facts,
});

describe('nextReminderDay', () => {
  it('donne le lundi qui suit', () => {
    expect(nextReminderDay('2026-12-25')).toBe(DAY); // vendredi
    expect(nextReminderDay('2026-12-27')).toBe(DAY); // dimanche
    expect(nextReminderDay(DAY)).toBe('2027-01-04'); // lundi : le suivant
  });
});

describe('checklistReminder', () => {
  it('montre ce qui presse ce lundi-là, dans l’ordre', () => {
    const reminder = checklistReminder(
      wedding,
      list(
        { label: 'Envoyer les invitations', dueOn: '2026-12-30' },
        { label: 'Plus tard', dueOn: '2027-01-05' },
        { label: 'Réserver le DJ', offset: '3m' },
        { label: 'Réserver le traiteur', dueOn: '2026-12-10' },
        { label: 'Déjà faite', dueOn: '2026-12-10', done: true },
      ),
      DAY,
    );
    expect(reminder).toMatchObject({
      subject: 'Cette semaine : 3 choses pour ton mariage',
      intro: 'le mariage est dans 72 jours. Voici ta semaine.',
      hidden: 0,
    });
    expect(reminder?.tasks.map((t) => [t.label, t.status, t.late])).toEqual([
      ['Réserver le traiteur', 'En retard, prévu avant le 10 déc.', true],
      ['Réserver le DJ', 'Dès que possible', false],
      ['Envoyer les invitations', 'Avant le 30 déc.', false],
    ]);
  });

  it('au-delà de 5 tâches, compte les autres', () => {
    const reminder = checklistReminder(
      wedding,
      list(...Array.from({ length: 7 }, () => ({ dueOn: DAY }))),
      DAY,
    );
    expect(reminder?.tasks).toHaveLength(5);
    expect(reminder?.hidden).toBe(2);
    expect(reminder?.subject).toContain('7 choses');
  });

  it('une seule tâche, la veille et le jour même', () => {
    const one = list({ dueOn: DAY });
    expect(checklistReminder({ type: 'party', date: '2026-12-29' }, one, DAY)).toMatchObject({
      subject: 'Cette semaine : 1 chose pour ta soirée',
      intro: 'la soirée est demain. Voici ta semaine.',
    });
    expect(checklistReminder({ type: 'other', date: DAY }, one, DAY)?.intro).toContain(
      'l’événement est aujourd’hui',
    );
  });

  it('rien à faire, ou événement passé : pas d’e-mail', () => {
    expect(checklistReminder(wedding, list({ dueOn: '2027-02-01' }, {}), DAY)).toBeNull();
    expect(
      checklistReminder({ type: 'wedding', date: '2026-12-27' }, list({ dueOn: DAY }), DAY),
    ).toBeNull();
  });
});

describe('le réglage du rappel', () => {
  const channels = { email: true, push: false, sms: false };
  const prefs: NotificationPrefs = {
    quotes: channels,
    messages: channels,
    bookings: channels,
    marketing: channels,
  };
  it('allumé par défaut, même pour un compte d’avant', () => {
    expect(wantsChecklistReminder(prefs)).toBe(true);
    const off = setChecklistReminder(prefs, false);
    expect(wantsChecklistReminder(off)).toBe(false);
    expect(off.quotes).toBe(channels);
    expect(wantsChecklistReminder(setChecklistReminder(off, true))).toBe(true);
  });
});
