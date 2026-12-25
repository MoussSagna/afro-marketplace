-- Tests SQL (pgTAP) du budget détaillé d'un événement (25/12/2026) : droits d'accès, garde-fous, suppression.
-- Les parcours complets sont dans packages/common/src/api/contract/eventFinances.contract.ts.
-- Aïssatou (cliente) : ae57538d-… ; Ibrahim (client) : 14c72e08-… ; Saveurs de Dakar (traiteur) : 4c57866f-… ;
-- « Mariage de Aïssatou » : 4e8f5c2e-…
begin;
select plan(17);

-- ------------------------------------------------ Non connecté
set local role anon;
select throws_ok('select * from public.event_expenses', '42501', null, 'Non connecté : aucune dépense lisible');
select throws_ok(
  $$ select public.event_finances('4e8f5c2e-a4d8-4942-bce1-ef93d486df8c') $$,
  '42501', null, 'Ni aucun budget'
);

-- ------------------------------------------------ Aïssatou, organisatrice
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "ae57538d-15ec-4915-ae3e-dc28f5f33d53", "role": "authenticated"}', true);
select lives_ok(
  $$ select public.add_event_expense(
       '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Location de la salle', 320000, null, null, null, 100000, current_date) $$,
  'Elle ajoute une dépense déjà payée en partie'
);
select lives_ok(
  $$ select public.save_event_budget_posts(
       '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', '[{"label": "Fleurs", "planned_amount": 50000}]') $$,
  'Et un poste à elle'
);
select is(
  (select manual_expenses from public.my_events where id = '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c'),
  320000::bigint, '« Mes événements » compte la dépense'
);
select throws_ok(
  $$ insert into public.event_payments (event_id, expense_id, amount, paid_on)
     select event_id, id, 9000000, current_date from public.event_expenses $$,
  '42501', null, 'Elle ne contourne pas les fonctions (paiement direct)'
);
select throws_ok(
  $$ update public.event_expenses set amount = 1 $$, '42501', null, 'Ni pour modifier une dépense'
);
select throws_ok(
  $$ select public.save_event_budget_posts(
       '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', '[{"label": "Fleurs"}, {"label": "FLEURS"}]') $$,
  'P0001', 'Ce poste est déjà dans la liste', 'Deux postes du même nom sont refusés'
);
select throws_ok(
  $$ select public.check_event_payment(1, current_date, 1) $$,
  '42501', null, 'Les fonctions internes ne sont pas appelables'
);

-- ------------------------------------------------ Ibrahim, un autre client
select set_config('request.jwt.claims', '{"sub": "14c72e08-5d82-471c-a037-b54d4b29bb4a", "role": "authenticated"}', true);
select is(
  (select count(*) from public.event_expenses) + (select count(*) from public.event_payments)
    + (select count(*) from public.event_budget_posts),
  0::bigint, 'Ibrahim ne voit rien du budget d’Aïssatou'
);
select throws_ok(
  $$ select public.event_finances('4e8f5c2e-a4d8-4942-bce1-ef93d486df8c') $$,
  'P0001', 'Événement introuvable.', 'Pour lui, l’événement n’existe pas'
);
select throws_ok(
  $$ select public.add_event_expense(
       '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Pirate', 100, null, null, null, null, null) $$,
  'P0001', 'Événement introuvable.', 'Il n’y ajoute rien non plus'
);

-- ------------------------------------------------ Un prestataire de l'événement
select set_config('request.jwt.claims', '{"sub": "4c57866f-9825-4603-b41e-a352c0a571e9", "role": "authenticated"}', true);
select is((select count(*) from public.event_expenses), 0::bigint, 'Un prestataire ne voit aucune dépense');
select throws_ok(
  $$ select public.add_event_expense(
       '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Pirate', 100, null, null, null, null, null) $$,
  'P0001', 'Réservé aux comptes client : un compte prestataire ne peut pas faire ça.',
  'Et n’en ajoute pas'
);

-- ------------------------------------------------ Suppression du compte (RGPD)
reset role;
update public.profiles set status = 'deleted' where id = 'ae57538d-15ec-4915-ae3e-dc28f5f33d53';
select is((select count(*) from public.event_expenses), 0::bigint, 'Compte supprimé : dépenses effacées');
select is((select count(*) from public.event_payments), 0::bigint, 'Paiements effacés');
select is((select count(*) from public.event_budget_posts), 0::bigint, 'Postes effacés');

select * from finish();
rollback;
