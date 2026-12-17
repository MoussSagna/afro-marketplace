-- Tests SQL (pgTAP) des invités d'un événement (17/12/2026).
-- Aïssatou (cliente) : ae57538d-… ; Ibrahim (client, sans réservation) : 14c72e08-… ;
-- Saveurs de Dakar (compte prestataire) : 4c57866f-… ;
-- « Mariage de Aïssatou » : 4e8f5c2e-… ; son invitée Aminata Diop : 683961a0-…
begin;
select plan(17);

-- ------------------------------------------------ Non connecté
set local role anon;
select throws_ok('select * from public.event_guests', '42501', null, 'Non connecté : aucun invité lisible');

-- ------------------------------------------------ Aïssatou, organisatrice
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "ae57538d-15ec-4915-ae3e-dc28f5f33d53", "role": "authenticated"}', true);
select is(
  (select count(*) from public.event_guests where event_id = '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c'),
  14::bigint, 'Elle voit les 14 invités de son mariage'
);
select throws_ok(
  $$ insert into public.event_guests (event_id, first_name, last_name, email)
     values ('4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Ami', 'Diop', ' AMINATA.diop@gmail.com') $$,
  'P0001', 'Un autre invité a déjà cette adresse e-mail.', 'Même e-mail (casse, espaces) refusé'
);
select throws_ok(
  $$ insert into public.event_guests (event_id, first_name, last_name, phone)
     values ('4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Ami', 'Diop', '+33 6 12 34 56 78') $$,
  'P0001', 'Un autre invité a déjà ce numéro de téléphone.', 'Même numéro (+33) refusé'
);
select lives_ok(
  $$ insert into public.event_guests (event_id, first_name, last_name)
     values ('4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Aminata', 'Diop') $$,
  'Un homonyme sans coordonnées communes est accepté'
);
select throws_ok(
  $$ insert into public.event_guests (event_id, first_name, last_name, email)
     values ('4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Awa', 'Sow', 'pas-un-email') $$,
  '23514', null, 'E-mail invalide refusé par la base'
);
select throws_ok(
  $$ insert into public.event_guests (event_id, first_name, last_name, companions)
     values ('4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Awa', 'Sow', 21) $$,
  '23514', null, 'Plus de 20 accompagnants refusé'
);
select throws_ok(
  $$ update public.event_guests set event_id = gen_random_uuid()
     where id = '683961a0-ff5a-4078-8aeb-20b587e4ece2' $$,
  '42501', null, 'Un invité ne change pas d’événement'
);
select lives_ok(
  $$ update public.event_guests set status = 'declined'
     where id = '683961a0-ff5a-4078-8aeb-20b587e4ece2' $$,
  'Elle change la réponse d’une invitée'
);

-- ------------------------------------------------ Ibrahim, un autre client
select set_config('request.jwt.claims', '{"sub": "14c72e08-5d82-471c-a037-b54d4b29bb4a", "role": "authenticated"}', true);
select is((select count(*) from public.event_guests), 0::bigint, 'Ibrahim ne voit aucun invité d’Aïssatou');
select throws_ok(
  $$ insert into public.event_guests (event_id, first_name, last_name)
     values ('4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Pirate', 'X') $$,
  'P0001', 'Événement introuvable.', 'Ni n’en ajoute dans son événement'
);
update public.event_guests set notes = 'Piraté' where id = '683961a0-ff5a-4078-8aeb-20b587e4ece2';
delete from public.event_guests where event_id = '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c';
reset role;
select is(
  (select count(*) from public.event_guests
   where event_id = '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c' and notes is distinct from 'Piraté'),
  15::bigint, 'Ni ne les modifie, ni ne les supprime'
);

-- ------------------------------------------------ Un compte prestataire
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "4c57866f-9825-4603-b41e-a352c0a571e9", "role": "authenticated"}', true);
select is((select count(*) from public.event_guests), 0::bigint, 'Un prestataire ne voit aucun invité');

-- ------------------------------------------------ Supprimer son compte efface les invités
select set_config('request.jwt.claims', '{"sub": "14c72e08-5d82-471c-a037-b54d4b29bb4a", "role": "authenticated"}', true);
insert into public.events (type, name, date, city, postal_code, guest_count)
values ('party', 'Fête d’Ibrahim', current_date + 30, 'Paris', '75011', 20);
select lives_ok(
  $$ insert into public.event_guests (event_id, first_name, last_name, phone)
     select id, 'Fatou', 'Sow', '07 81 44 02 13' from public.events where name = 'Fête d’Ibrahim' $$,
  'Ibrahim ajoute un invité à son événement (même numéro qu’une invitée d’Aïssatou : autre événement, accepté)'
);
select is((select count(*) from public.event_guests), 1::bigint, 'Il voit son invité');
select lives_ok('select public.delete_my_account()', 'Ibrahim supprime son compte');
reset role;
select is(
  (select count(*) from public.event_guests g join public.events e on e.id = g.event_id
   where e.client_id = '14c72e08-5d82-471c-a037-b54d4b29bb4a'),
  0::bigint, 'Les invités de ses événements sont effacés'
);

select * from finish();
rollback;
