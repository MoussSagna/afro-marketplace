-- Tests SQL (pgTAP) de l'import des invités (18/12/2026), fonction import_event_guests.
-- Aïssatou (cliente) : ae57538d-… ; Ibrahim (client) : 14c72e08-… ;
-- « Mariage de Aïssatou » : 4e8f5c2e-… (14 invités) ; son invitée Aminata Diop : 683961a0-…
begin;
select plan(9);

-- Un événement d'Ibrahim, pour tenter d'y faire passer un invité d'Aïssatou.
insert into public.events (id, client_id, type, name, date, city, postal_code, guest_count)
values ('00000000-0000-4000-8000-000000000020', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'birthday',
        'Anniversaire test', current_date + 60, 'Lyon', '69001', 30);

-- ------------------------------------------------ Non connecté
set local role anon;
select throws_ok(
  $$ select * from public.import_event_guests('4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', '[{"first_name": "A", "last_name": "B", "status": "pending", "companions": 0, "children": 0}]') $$,
  '42501', null, 'Non connecté : import impossible'
);

-- ------------------------------------------------ Aïssatou, organisatrice
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "ae57538d-15ec-4915-ae3e-dc28f5f33d53", "role": "authenticated"}', true);
select is(
  (select count(*) from public.import_event_guests('4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', $j$[
    {"first_name": "Binta", "last_name": "Sall", "email": "binta@example.fr", "status": "pending", "companions": 0, "children": 0},
    {"id": "683961a0-ff5a-4078-8aeb-20b587e4ece2", "first_name": "Aminata", "last_name": "Diop Ba", "email": "aminata.diop@gmail.com", "phone": "06 12 34 56 78", "status": "declined", "companions": 1, "children": 2}
  ]$j$::jsonb)),
  2::bigint, 'Un ajout et une mise à jour en une fois'
);
select is(
  (select count(*) from public.event_guests where event_id = '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c'),
  15::bigint, 'L’invitée ajoutée est dans la liste'
);
select is(
  (select last_name || ' ' || status from public.event_guests where id = '683961a0-ff5a-4078-8aeb-20b587e4ece2'),
  'Diop Ba declined', 'L’invitée existante est mise à jour'
);
select throws_ok(
  $$ select * from public.import_event_guests('4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', $j$[
    {"first_name": "Coumba", "last_name": "Ndiaye", "status": "pending", "companions": 0, "children": 0},
    {"first_name": "Copie", "last_name": "Binta", "email": "BINTA@example.fr", "status": "pending", "companions": 0, "children": 0}
  ]$j$::jsonb) $$,
  'P0001', 'Un autre invité a déjà cette adresse e-mail.', 'Un doublon refusé par la base…'
);
select is(
  (select count(*) from public.event_guests where first_name = 'Coumba'),
  0::bigint, '… annule tout l’import (la ligne valide n’est pas gardée)'
);
select throws_ok(
  $$ select * from public.import_event_guests('4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', '[]') $$,
  'P0001', 'Entre 1 et 1 000 invités par import.', 'Import vide refusé'
);

-- ------------------------------------------------ Ibrahim, un autre client
select set_config('request.jwt.claims', '{"sub": "14c72e08-5d82-471c-a037-b54d4b29bb4a", "role": "authenticated"}', true);
select throws_ok(
  $$ select * from public.import_event_guests('4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', '[{"first_name": "Pirate", "last_name": "X", "status": "pending", "companions": 0, "children": 0}]') $$,
  'P0001', 'Événement introuvable.', 'Ibrahim ne peut pas importer dans le mariage d’Aïssatou'
);
select throws_ok(
  $$ select * from public.import_event_guests(
       '00000000-0000-4000-8000-000000000020',
       '[{"id": "683961a0-ff5a-4078-8aeb-20b587e4ece2", "first_name": "Pirate", "last_name": "X", "status": "pending", "companions": 0, "children": 0}]') $$,
  'P0001', 'Invité introuvable.', 'Ni modifier un invité d’Aïssatou en passant par son propre événement'
);

select * from finish();
rollback;
