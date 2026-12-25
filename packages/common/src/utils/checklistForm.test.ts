import { describe, expect, it } from 'vitest';
import type { EventTask } from '../types';
import { initialTaskForm, taskFormSchema, type TaskFormValues } from './checklistForm';

const TODAY = '2026-12-25'; // un vendredi
const form = (values: Partial<TaskFormValues> = {}): TaskFormValues => ({
  ...initialTaskForm(),
  label: 'Louer des chaises',
  ...values,
});
const caterer: EventTask = {
  id: 't1',
  label: 'Réserver le traiteur',
  dueOn: '2026-12-10',
  offset: '3m',
  templateKey: 'caterer',
};

describe('formulaire d’une tâche', () => {
  it('par défaut, sans date ni personne', () => {
    expect(taskFormSchema(TODAY).parse(form({ label: '  Louer des chaises ' }))).toEqual({
      label: 'Louer des chaises',
    });
  });

  it('« Cette semaine » : dimanche ; « Dans un mois » : le même jour du mois suivant', () => {
    const dueOn = (when: TaskFormValues['when'], today = TODAY) =>
      taskFormSchema(today).parse(form({ when })).dueOn;
    expect(dueOn('week')).toBe('2026-12-27');
    expect(dueOn('week', '2026-12-27')).toBe('2026-12-27');
    expect(dueOn('month')).toBe('2027-01-25');
  });

  it('nom vide ou date manquante : l’erreur est sous le bon champ', () => {
    const { error } = taskFormSchema(TODAY).safeParse(form({ label: ' ', when: 'date' }));
    expect(error?.issues.map((i) => [i.path[0], i.message])).toEqual([
      ['dueOn', 'Choisis une date'],
      ['label', 'Indique ce qu’il faut faire'],
    ]);
  });

  it('modifier : le délai conseillé reste tant que la date ne change pas', () => {
    const schema = taskFormSchema(TODAY, caterer);
    const { id: _id, ...unchanged } = caterer;
    expect(schema.parse({ ...initialTaskForm(caterer), assignee: 'Moussa' })).toEqual({
      ...unchanged,
      assignee: 'Moussa',
    });
    expect(schema.parse({ ...initialTaskForm(caterer), dueOn: '2027-01-05' })).toEqual({
      label: caterer.label,
      dueOn: '2027-01-05',
      templateKey: 'caterer',
    });
    expect(schema.parse({ ...initialTaskForm(caterer), when: 'none' })).not.toHaveProperty(
      'offset',
    );
  });

  it('modifier une tâche « Dès que possible » sans toucher à la date : elle le reste', () => {
    const asap: EventTask = { ...caterer, dueOn: undefined };
    expect(
      taskFormSchema(TODAY, asap).parse({ ...initialTaskForm(asap), assignee: 'Moussa' }),
    ).toMatchObject({ offset: '3m', assignee: 'Moussa' });
  });
});
