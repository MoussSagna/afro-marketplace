import {
  CHECKLIST_TASKS,
  addDays,
  groupTodo,
  summarizeEventChecklist,
  type Category,
  type EventTask,
} from '@afro/common';
import { mockDb } from '@afro/common/mocks';
import { describe, expect, it } from 'vitest';
import {
  autoTickHint,
  groupTitle,
  offsetLabel,
  taskAction,
  taskDateLabel,
  taskStatusLabel,
  urgencyLabel,
} from './checklistDisplay';
import { todayInParis } from './eventDisplay';

const TODAY = '2026-12-25';
const facts = { budgetSet: false, guestListStarted: false, booked: [] };
const summarize = (tasks: Omit<EventTask, 'id' | 'label'>[]) =>
  summarizeEventChecklist(
    { facts, tasks: tasks.map((t, i) => ({ id: `t${i}`, label: `Tâche ${i}`, ...t })) },
    TODAY,
  );

describe('affichage de la checklist', () => {
  it('groupes : retard, dès que possible, 7 jours, un par mois, puis sans date', () => {
    const { todo } = summarize([
      {},
      { dueOn: '2028-01-10' },
      { dueOn: '2027-02-10' },
      { dueOn: '2027-01-10' },
      { dueOn: '2027-01-20' },
      { dueOn: '2026-12-30' },
      { offset: '3m' },
      { dueOn: '2026-12-10' },
    ]);
    expect(groupTodo(todo).map((g) => [groupTitle(g, TODAY), g.items.length])).toEqual([
      ['En retard', 1],
      ['Dès que possible', 1],
      ['Dans les 7 jours', 1],
      ['Janvier', 2],
      ['Février', 1],
      ['Janvier 2028', 1],
      ['Sans date', 1],
    ]);
  });

  it('dates et état en français', () => {
    const { todo } = summarize([
      { dueOn: '2026-12-10' },
      { offset: '3m' },
      { dueOn: '2026-12-26' },
      {},
    ]);
    expect(todo.map(taskDateLabel)).toEqual([
      'Prévu avant le 10 déc.',
      'Conseillé 3 mois avant',
      'Avant le 26 déc.',
      '',
    ]);
    expect(todo.map((i) => taskStatusLabel(i, TODAY))).toEqual([
      'En retard de 15 jours',
      'À faire dès que possible',
      'À faire demain',
      'Sans date',
    ]);
    expect([offsetLabel('1w'), offsetLabel('10w'), offsetLabel('1m')]).toEqual([
      '1 semaine avant',
      '10 semaines avant',
      '1 mois avant',
    ]);
    expect(urgencyLabel({ late: 1, soon: 2 })).toBe('1 en retard, 2 à faire dans les 7 jours');
    expect(urgencyLabel({ late: 0, soon: 0 })).toBe('Rien d’urgent cette semaine');
  });
});

describe('ce que l’on peut faire pour une tâche', () => {
  const categories = (): Category[] => mockDb.data.categories;
  const event = { id: 'evt', city: 'Paris', date: addDays(todayInParis(), 60) };
  const action = (templateKey?: string, at = event) =>
    taskAction({ templateKey }, at, categories());

  it('un métier : la recherche pour l’événement, ou publier un besoin', () => {
    const found = action('caterer')!;
    expect(found.long).toBe('Chercher un traiteur');
    expect(action('cake')!.href).toContain('categorie=patisserie');
    expect(action('cake')!.publishHref).toBe(
      '/evenements/evt/besoins/nouveau?prestation=patisserie',
    );
  });

  it('deux métiers : leur famille, avec les deux sous-catégories cochées', () => {
    const query = new URL(action('music')!.href, 'https://x').searchParams;
    expect(query.get('categorie')).toBe('musique-animation');
    expect(query.get('sous-categories')).toBe('dj,musique-live');
  });

  it('un autre onglet, ou rien', () => {
    expect(action('invitations')).toMatchObject({
      short: 'Inviter',
      href: '/evenements/evt?onglet=invites',
    });
    expect(action('last-payments')!.href).toBe('/evenements/evt?onglet=budget');
    expect(action('rings')).toBeNull();
    expect(action()).toBeNull();
    expect(action('toString')).toBeNull();
  });

  it('événement passé : on ne cherche plus de prestataire', () => {
    expect(action('caterer', { ...event, date: addDays(todayInParis(), -1) })).toBeNull();
  });

  it('chaque tâche à réserver sait qui chercher', () => {
    for (const [key, task] of Object.entries(CHECKLIST_TASKS)) {
      if (!('auto' in task) || task.auto.kind !== 'booked') continue;
      expect(action(key)?.long).toMatch(/^Chercher une? /);
      expect(autoTickHint({ templateKey: key })).not.toContain('undefined');
    }
  });
});
