-- Tests SQL (pgTAP) de la checklist d'un événement (25/12/2026) : droits d'accès, garde-fous, suppression.
-- Les parcours complets sont dans packages/common/src/api/contract/eventChecklist.contract.ts.
-- Aïssatou (cliente) : ae57538d-… ; Ibrahim (client) : 14c72e08-… ; Saveurs de Dakar (traiteur) : 4c57866f-… ;
-- « Mariage de Aïssatou » : 4e8f5c2e-…
begin;
select plan(20);

-- Point de départ connu, quelle que soit la démo.
delete from public.event_checklists where event_id = '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c';

-- ------------------------------------------------ Non connecté
set local role anon;
select throws_ok('select * from public.event_tasks', '42501', null, 'Non connecté : aucune tâche lisible');
select throws_ok(
  $$ select public.event_checklist('4e8f5c2e-a4d8-4942-bce1-ef93d486df8c') $$,
  '42501', null, 'Ni aucune checklist'
);
select throws_ok(
  $$ select public.move_event_tasks('4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', '[]') $$,
  '42501', null, 'Et il ne décale rien'
);

-- ------------------------------------------------ Aïssatou, organisatrice
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "ae57538d-15ec-4915-ae3e-dc28f5f33d53", "role": "authenticated"}', true);
select lives_ok(
  $$ select public.start_event_checklist('4e8f5c2e-a4d8-4942-bce1-ef93d486df8c',
       '[{"label": "Réserver le traiteur", "due_offset": "3m", "template_key": "caterer"}, {"label": "Louer des chaises"}]') $$,
  'Elle commence sa checklist'
);
select results_eq(
  'select label from public.event_tasks order by position',
  array['Réserver le traiteur', 'Louer des chaises'], 'Dans l’ordre reçu'
);
select throws_ok(
  $$ insert into public.event_tasks (event_id, label, position)
     values ('4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Directe', 9) $$,
  '42501', null, 'Elle ne contourne pas les fonctions'
);
select throws_ok(
  $$ update public.event_tasks set done = true $$, '42501', null, 'Ni pour cocher'
);
select throws_ok(
  $$ select public.insert_event_tasks('4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', '[]') $$,
  '42501', null, 'Les fonctions internes ne sont pas appelables'
);
-- Exception au garde-fou de 15_evenements_budget.test.sql : le montant exact ne sort jamais.
select is(
  public.event_checklist('4e8f5c2e-a4d8-4942-bce1-ef93d486df8c') -> 'facts' -> 'budgetSet',
  'true'::jsonb, 'La checklist dit que le budget est fixé, par vrai ou faux'
);
select unalike(
  public.event_checklist('4e8f5c2e-a4d8-4942-bce1-ef93d486df8c')::text,
  '%1500000%', 'Sans jamais donner son montant'
);

-- ------------------------------------------------ Ibrahim, un autre client
select set_config('request.jwt.claims', '{"sub": "14c72e08-5d82-471c-a037-b54d4b29bb4a", "role": "authenticated"}', true);
select is(
  (select count(*) from public.event_tasks where event_id = '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c')
    + (select count(*) from public.event_checklists where event_id = '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c'),
  0::bigint, 'Ibrahim ne voit rien de la checklist d’Aïssatou'
);
select throws_ok(
  $$ select public.event_checklist('4e8f5c2e-a4d8-4942-bce1-ef93d486df8c') $$,
  'P0001', 'Événement introuvable.', 'Pour lui, l’événement n’existe pas'
);
select throws_ok(
  $$ select public.add_event_task('4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', '{"label": "Pirate"}') $$,
  'P0001', 'Événement introuvable.', 'Il n’y ajoute rien non plus'
);
select throws_ok(
  $$ select public.move_event_tasks('4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', '[]') $$,
  'P0001', 'Événement introuvable.', 'Et ne décale rien'
);

-- ------------------------------------------------ Un prestataire
select set_config('request.jwt.claims', '{"sub": "4c57866f-9825-4603-b41e-a352c0a571e9", "role": "authenticated"}', true);
select is((select count(*) from public.event_tasks), 0::bigint, 'Un prestataire ne voit aucune tâche');
select throws_ok(
  $$ select public.event_checklist('4e8f5c2e-a4d8-4942-bce1-ef93d486df8c') $$,
  'P0001', 'Événement introuvable.', 'Même en ayant reçu une demande pour ce mariage'
);
select throws_ok(
  $$ select public.add_event_task('4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', '{"label": "Pirate"}') $$,
  'P0001', 'Réservé aux comptes client : un compte prestataire ne peut pas faire ça.',
  'Et n’en ajoute pas'
);
select throws_ok(
  $$ select public.move_event_tasks('4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', '[]') $$,
  'P0001', 'Réservé aux comptes client : un compte prestataire ne peut pas faire ça.',
  'Et n’en décale pas'
);

-- ------------------------------------------------ Suppression du compte (RGPD)
reset role;
update public.profiles set status = 'deleted' where id = 'ae57538d-15ec-4915-ae3e-dc28f5f33d53';
select is(
  (select count(*) from public.event_checklists where event_id = '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c'),
  0::bigint, 'Compte supprimé : checklist effacée'
);
select is(
  (select count(*) from public.event_tasks where event_id = '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c'),
  0::bigint, 'Tâches effacées'
);

select * from finish();
rollback;
