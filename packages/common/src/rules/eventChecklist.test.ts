import { describe, expect, it } from 'vitest';
import { startEventChecklistInputSchema, plannedEventTypeSchema } from '../schemas';
import { buildSeed } from '../mocks/seed/buildSeed';
import { seedCategories } from '../mocks/seed/catalogue';
import type { EventChecklistFacts, EventTask } from '../types';
import {
  planTaskShift,
  summarizeEventChecklist,
  taskAutoReason,
  taskDoneChoice,
  taskTarget,
  taskTiming,
} from './eventChecklist';
import {
  CHECKLIST_MOMENTS,
  CHECKLIST_TASKS,
  buildChecklist,
  groupProposal,
  offsetDate,
  type ChecklistTask,
} from './eventChecklistTemplates';

const NO_FACTS: EventChecklistFacts = { budgetSet: false, guestListStarted: false, booked: [] };
const CATERER: EventChecklistFacts = {
  ...NO_FACTS,
  booked: [{ providerName: 'Saveurs de Dakar', categorySlugs: ['patisserie', 'traiteurs'] }],
};
const TODAY = '2026-12-25';
const WEDDING = { type: 'wedding', date: '2027-03-10' } as const;
const task = (id: string, extra: Partial<EventTask> = {}): EventTask => ({
  id,
  label: id,
  ...extra,
});

describe('offsetDate', () => {
  it.each([
    ['2027-03-10', '3m', '2026-12-10'],
    ['2027-03-10', '10w', '2026-12-30'],
    ['2027-03-10', '1w', '2027-03-03'],
    ['2027-01-15', '1m', '2026-12-15'],
    ['2027-03-10', '14m', '2026-01-10'],
    // Le jour n'existe pas : dernier jour du mois (année normale, puis bissextile).
    ['2027-03-31', '1m', '2027-02-28'],
    ['2028-03-31', '1m', '2028-02-29'],
    ['2027-07-31', '1m', '2027-06-30'],
  ])('%s, %s avant → %s', (date, offset, expected) => {
    expect(offsetDate(date, offset)).toBe(expected);
  });
});

describe('buildChecklist', () => {
  it('mariage de la maquette : 21 tâches avec mairie, dot et soirée dansante', () => {
    const moments = CHECKLIST_MOMENTS.wedding.filter((m) => m.selected).map((m) => m.id);
    const tasks = buildChecklist(WEDDING, moments, '2026-11-05');
    expect(tasks).toHaveLength(21);
    expect(tasks[0]).toEqual({ label: 'Fixer ton budget', templateKey: 'budget', offset: '6m' });
    expect(tasks.find((t) => t.templateKey === 'caterer')).toEqual({
      label: 'Réserver le traiteur',
      templateKey: 'caterer',
      offset: '3m',
      dueOn: '2026-12-10',
    });
  });

  it('chaque moment ajoute ses tâches, et seulement les siennes', () => {
    const keys = (moments: Parameters<typeof buildChecklist>[1]) =>
      buildChecklist(WEDDING, moments, TODAY).map((t) => t.templateKey);
    const base = keys([]);
    expect(base).toHaveLength(16);
    const added = (moment: Parameters<typeof buildChecklist>[1][number]) =>
      keys([moment]).filter((k) => !base.includes(k));
    expect(added('civil')).toEqual(['town-hall']);
    expect(added('religious')).toEqual(['officiant', 'readings']);
    expect(added('dowry')).toEqual(['dowry-families', 'dowry-gifts']);
    expect(added('henna')).toEqual(['henna-artist', 'henna-outfits']);
    expect(added('party')).toEqual(['music', 'playlist']);
  });

  it('délai déjà passé : pas de date, donc « Dès que possible » ; le jour même garde sa date', () => {
    const tasks = buildChecklist(WEDDING, [], '2026-12-10');
    expect(tasks.find((t) => t.templateKey === 'photographer')).not.toHaveProperty('dueOn');
    expect(tasks.find((t) => t.templateKey === 'caterer')).toHaveProperty('dueOn', '2026-12-10');
  });

  it.each(plannedEventTypeSchema.options)(
    '%s : liste valide, sans doublon, dans l’ordre',
    (type) => {
      const moments = CHECKLIST_MOMENTS[type].map((m) => m.id);
      const tasks = buildChecklist({ type, date: '2027-12-15' }, moments, TODAY);
      expect(tasks.length).toBeGreaterThan(8);
      expect(() => startEventChecklistInputSchema.parse({ tasks })).not.toThrow();
      expect(new Set(tasks.map((t) => t.templateKey)).size).toBe(tasks.length);
      const dates = tasks.map((t) => t.dueOn!);
      expect(dates).toEqual([...dates].sort());
    },
  );

  it('les catégories qui cochent une tâche existent dans le catalogue', () => {
    const slugs = new Set(buildSeed(new Date()).categories.map((c) => c.slug));
    const known: ChecklistTask[] = Object.values(CHECKLIST_TASKS);
    const rules = known.flatMap((t) => t.auto ?? []);
    const used = rules.flatMap((r) => (r.kind === 'booked' ? r.categorySlugs : []));
    expect(used.length).toBeGreaterThan(8);
    expect(used.filter((slug) => !slugs.has(slug))).toEqual([]);
  });
});

describe('tâches cochées toutes seules', () => {
  it('un traiteur réservé coche « Réserver le traiteur », pas le DJ', () => {
    expect(taskAutoReason({ templateKey: 'caterer' }, CATERER)).toEqual({
      kind: 'booked',
      providerName: 'Saveurs de Dakar',
    });
    expect(taskAutoReason({ templateKey: 'music' }, CATERER)).toBeNull();
    expect(taskAutoReason({ templateKey: 'caterer' }, NO_FACTS)).toBeNull();
  });

  it('budget fixé, liste d’invités commencée', () => {
    const facts = { ...NO_FACTS, budgetSet: true, guestListStarted: true };
    expect(taskAutoReason({ templateKey: 'budget' }, facts)).toEqual({ kind: 'budget' });
    expect(taskAutoReason({ templateKey: 'guest-list' }, facts)).toEqual({ kind: 'guests' });
  });

  it('tâche du client, sans règle ou inconnue de cette version : jamais', () => {
    expect(taskAutoReason({}, CATERER)).toBeNull();
    expect(taskAutoReason({ templateKey: 'rings' }, CATERER)).toBeNull();
    expect(taskAutoReason({ templateKey: 'constructor' }, CATERER)).toBeNull();
  });

  it('taskDoneChoice : on n’enregistre que ce qui contredit les faits', () => {
    const caterer = { templateKey: 'caterer' };
    expect(taskDoneChoice(caterer, NO_FACTS, true)).toBe(true);
    expect(taskDoneChoice(caterer, NO_FACTS, false)).toBeNull();
    expect(taskDoneChoice(caterer, CATERER, false)).toBe(false);
    expect(taskDoneChoice(caterer, CATERER, true)).toBeNull();
    expect(taskDoneChoice({}, NO_FACTS, true)).toBe(true);
  });
});

describe('taskTiming', () => {
  it.each([
    [{ dueOn: '2026-12-24' }, 'late'],
    [{ dueOn: '2026-12-25' }, 'soon'],
    [{ dueOn: '2027-01-01' }, 'soon'],
    [{ dueOn: '2027-01-02' }, 'later'],
    [{ offset: '3m' }, 'asap'],
    [{}, 'undated'],
  ])('%o → %s', (input, expected) => {
    expect(taskTiming(input, TODAY)).toBe(expected);
  });
});

describe('summarizeEventChecklist', () => {
  it('range les tâches, compte ce qui presse et la progression', () => {
    const summary = summarizeEventChecklist(
      {
        facts: CATERER,
        tasks: [
          task('sans-date'),
          task('fevrier', { dueOn: '2027-02-10' }),
          task('janvier', { dueOn: '2027-01-10' }),
          task('invitations', { dueOn: '2026-12-30' }),
          task('vite', { offset: '6m' }),
          task('retard', { dueOn: '2026-12-10' }),
          task('traiteur', { templateKey: 'caterer', dueOn: '2026-12-10' }),
          task('cochee', { dueOn: '2026-12-20', done: true }),
        ],
      },
      TODAY,
    );
    expect(summary.todo.map((i) => i.task.id)).toEqual([
      'retard',
      'vite',
      'invitations',
      'janvier',
      'fevrier',
      'sans-date',
    ]);
    expect(summary.done.map((i) => [i.task.id, i.auto?.kind ?? null])).toEqual([
      ['cochee', null],
      ['traiteur', 'booked'],
    ]);
    expect(summary).toMatchObject({ total: 8, percent: 25, late: 1, soon: 2, urgent: 3 });
  });

  it('le choix du client l’emporte sur les faits, dans les deux sens', () => {
    const tasks = [
      task('decochee', { templateKey: 'caterer', done: false }),
      task('cochee', { templateKey: 'music', done: true }),
    ];
    const summary = summarizeEventChecklist({ tasks, facts: CATERER }, TODAY);
    expect(summary.todo.map((i) => i.task.id)).toEqual(['decochee']);
    expect(summary.done).toMatchObject([{ task: { id: 'cochee' }, auto: null }]);
  });

  it('liste vide : 0 %', () => {
    expect(summarizeEventChecklist({ tasks: [], facts: NO_FACTS }, TODAY)).toEqual({
      todo: [],
      done: [],
      total: 0,
      percent: 0,
      late: 0,
      soon: 0,
      urgent: 0,
    });
  });
});

describe('planTaskShift : la date de l’événement change', () => {
  const tasks = [
    task('traiteur', { offset: '3m', dueOn: '2026-12-10' }),
    task('déco', { offset: '2m', dueOn: '2027-01-10' }),
    task('salle', { offset: '6m' }),
    task('faite', { offset: '1w', dueOn: '2027-03-03', done: true }),
    task('minibus', { dueOn: '2027-01-20' }),
    task('sans date'),
  ];
  const plan = (eventDate: string) => {
    const { moves, kept } = planTaskShift({ tasks, facts: NO_FACTS }, eventDate, TODAY);
    return { moves: moves.map((m) => [m.task.id, m.dueOn, m.done]), kept: kept.map((t) => t.id) };
  };

  it('plus tard : les dates conseillées suivent, celles du client restent', () => {
    expect(plan('2027-04-10')).toEqual({
      moves: [
        ['traiteur', '2027-01-10', false],
        ['déco', '2027-02-10', false],
        ['faite', '2027-04-03', true],
      ],
      kept: ['minibus'],
    });
  });

  it('beaucoup plus tard : « Dès que possible » retrouve une date', () => {
    expect(plan('2027-09-10').moves).toContainEqual(['salle', '2027-03-10', false]);
  });

  it('plus tôt : un délai déjà passé devient « Dès que possible », pas un retard', () => {
    expect(plan('2027-01-31').moves).toEqual([
      ['traiteur', null, false],
      ['déco', null, false],
      ['faite', '2027-01-24', true],
    ]);
  });
});

describe('où se fait une tâche', () => {
  const target = (templateKey?: string, today = '2026-12-25') =>
    taskTarget({ templateKey }, '2027-03-10', seedCategories, today);

  it('le budget, les invités, les dépenses, ou un prestataire à chercher', () => {
    expect(target('budget')).toEqual({ kind: 'budget' });
    expect(target('invitations')).toEqual({ kind: 'guests' });
    expect(target('last-payments')).toEqual({ kind: 'expenses' });
    expect(target('cake')).toEqual({ kind: 'find', categorySlugs: ['patisserie'] });
    // Deux métiers : la famille qui les contient.
    expect(target('music')).toMatchObject({
      categorySlugs: ['dj', 'musique-live'],
      groupSlug: 'musique-animation',
    });
  });

  it('rien pour une tâche ajoutée par le client, inconnue, ou un événement passé', () => {
    expect([target('rings'), target(), target('toString')]).toEqual([null, null, null]);
    expect(target('cake', '2027-03-11')).toBeNull();
  });
});

it('la liste proposée se regroupe par délai ; un délai déjà passé : dès que possible', () => {
  const tasks = buildChecklist({ type: 'birthday', date: '2027-01-30' }, [], '2026-12-25');
  const groups = groupProposal(tasks);
  expect(groups.map((g) => g.offset)).toEqual([undefined, '1m', '3w', '2w', '1w']);
  expect(groups.flatMap((g) => g.tasks)).toEqual(tasks);
});
