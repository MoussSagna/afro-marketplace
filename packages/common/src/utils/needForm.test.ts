import { describe, expect, it } from 'vitest';
import { eventNeedMessages } from '../schemas/eventNeed';
import {
  initialNeedForm,
  needFormSchema,
  proposalFormSchema,
  type NeedFormValues,
} from './needForm';

const TODAY = '2026-12-25';
const EVENT_DATE = '2027-03-05';
const dates = { today: TODAY, eventDate: EVENT_DATE };

const values: NeedFormValues = {
  categoryId: 'cat-dj',
  title: 'DJ pour la soirée',
  description: 'On cherche un DJ afrobeats pour toute la soirée.',
  budgetMin: '400',
  budgetMax: '1 200,50',
  showBudget: true,
  closesOn: '2027-01-08',
};

/** Les messages d'erreur, rangés par champ. */
function errors(changes: Partial<NeedFormValues>, savedDeadline?: string) {
  const result = needFormSchema({ ...dates, savedDeadline }).safeParse({ ...values, ...changes });
  return Object.fromEntries((result.error?.issues ?? []).map((i) => [i.path.join('.'), i.message]));
}

describe('needFormSchema', () => {
  it('traduit les euros en centimes ; un budget vide est absent', () => {
    const schema = needFormSchema(dates);
    expect(schema.parse(values)).toMatchObject({ budgetMin: 40_000, budgetMax: 120_050 });
    expect(schema.parse({ ...values, budgetMin: '', budgetMax: ' ' })).toMatchObject({
      budgetMin: undefined,
      budgetMax: undefined,
    });
  });

  it('un message sous chaque champ mal rempli', () => {
    expect(errors({ categoryId: '', title: 'DJ', description: 'Un DJ', budgetMin: 'abc' })).toEqual(
      {
        categoryId: eventNeedMessages.categoryRequired,
        title: eventNeedMessages.titleTooShort,
        description: eventNeedMessages.descriptionTooShort,
        budgetMin: eventNeedMessages.budgetInvalid,
      },
    );
    expect(errors({ budgetMin: '700', budgetMax: '400' })).toEqual({
      budgetMax: eventNeedMessages.budgetOrder,
    });
    expect(errors({ closesOn: '' })).toEqual({ closesOn: eventNeedMessages.deadlineRequired });
  });

  it('date limite : d’aujourd’hui au jour de l’événement ; celle déjà enregistrée peut rester', () => {
    const outOfRange = { closesOn: eventNeedMessages.deadlineRange };
    expect(errors({ closesOn: TODAY })).toEqual({});
    expect(errors({ closesOn: EVENT_DATE })).toEqual({});
    expect(errors({ closesOn: '2026-12-24' })).toEqual(outOfRange);
    expect(errors({ closesOn: '2027-03-06' })).toEqual(outOfRange);
    expect(errors({ closesOn: '2026-12-24' }, '2026-12-24')).toEqual({});
  });
});

describe('initialNeedForm', () => {
  it('propose deux semaines, sans dépasser le jour de l’événement', () => {
    expect(initialNeedForm(dates)).toMatchObject({ closesOn: '2027-01-08', showBudget: true });
    expect(initialNeedForm({ ...dates, eventDate: '2026-12-30' }).closesOn).toBe('2026-12-30');
  });

  it('reprend le besoin à modifier', () => {
    const need = {
      id: 'need-1',
      eventId: 'evt-1',
      ...values,
      budgetMin: 40_000,
      budgetMax: undefined,
      status: 'open' as const,
      createdAt: '2026-12-20T10:00:00Z',
      updatedAt: '2026-12-20T10:00:00Z',
    };
    expect(initialNeedForm({ ...dates, need })).toEqual({ ...values, budgetMax: '' });
  });
});

describe('proposalFormSchema', () => {
  const message = 'Bonjour, je suis libre ce jour-là et je viens avec ma sono.';

  it('un message d’au moins 40 caractères, un prix facultatif', () => {
    expect(proposalFormSchema.parse({ message, priceFrom: '550' }).priceFrom).toBe(55_000);
    expect(proposalFormSchema.parse({ message, priceFrom: '' }).priceFrom).toBeUndefined();
    const result = proposalFormSchema.safeParse({ message: 'Dispo !', priceFrom: 'cher' });
    expect(result.error?.issues.map((i) => i.message)).toEqual([
      eventNeedMessages.proposalTooShort,
      eventNeedMessages.budgetInvalid,
    ]);
  });
});
