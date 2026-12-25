/*
 * La règle « cochée toute seule » existe deux fois : dans le code (taskAutoReason, pour l'écran) et dans la base
 * (event_task_auto_done, pour l'e-mail du lundi). Ici, on vérifie qu'elles répondent pareil pour chaque tâche connue.
 */
import { CHECKLIST_TASKS, taskAutoReason } from '@afro/common/rules';
import { createClient } from '@supabase/supabase-js';
import { expect, inject, it } from 'vitest';

type EventChecklistFacts = Parameters<typeof taskAutoReason>[1];

const { url, secretKey } = inject('supabase');
const admin = createClient(url!, secretKey!, { auth: { persistSession: false } });

const { data: categories, error } = await admin.from('categories').select('slug');
if (error) throw error;

const none: EventChecklistFacts = { budgetSet: false, guestListStarted: false, booked: [] };
const cases: [string, EventChecklistFacts][] = [
  ['aucun fait', none],
  ['budget fixé', { ...none, budgetSet: true }],
  ['liste d’invités commencée', { ...none, guestListStarted: true }],
  ...categories.map(({ slug }): [string, EventChecklistFacts] => [
    `réservé : ${slug}`,
    { ...none, booked: [{ providerName: 'Test', categorySlugs: [slug] }] },
  ]),
];

it('la base et l’écran cochent les mêmes tâches', async () => {
  const keys = [...Object.keys(CHECKLIST_TASKS), 'inconnue'];
  const ask = async (name: string, facts: EventChecklistFacts) => {
    const ticked = await Promise.all(
      keys.map(async (key) => {
        const answer = await admin.rpc('event_task_auto_done', {
          p_template_key: key,
          p_facts: facts,
        });
        if (answer.error) throw answer.error;
        return answer.data ? key : null;
      }),
    );
    return [name, ticked.filter(Boolean)];
  };
  const actual = [];
  for (const [name, facts] of cases) actual.push(await ask(name, facts));
  expect(actual).toEqual(
    cases.map(([name, facts]) => [
      name,
      keys.filter((templateKey) => taskAutoReason({ templateKey }, facts) !== null),
    ]),
  );
});
