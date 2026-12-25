-- Tests SQL (pgTAP) de « Publier un besoin » (24/12/2026) : droits d'accès, limites et suppression.
-- Les parcours complets sont dans packages/common/src/api/contract/eventNeeds.contract.ts.
-- Aïssatou (cliente) : ae57538d-… ; Ibrahim (client) : 14c72e08-… ; Saveurs de Dakar (traiteur) : 4c57866f-… ;
-- DJ Makossa Vibes : 87a755ec-… (profil 5e9871a4-…) ; « Mariage de Aïssatou » : 4e8f5c2e-… ;
-- son besoin de DJ (2 propositions) : 28a14d7e-… ; catégorie DJ : ad690ce9-…
begin;
select plan(23);

-- ------------------------------------------------ Non connecté
set local role anon;
select throws_ok('select * from public.event_needs', '42501', null, 'Non connecté : aucun besoin lisible');
select throws_ok('select * from public.event_proposals', '42501', null, 'Ni aucune proposition');
select throws_ok('select public.list_opportunities()', '42501', null, 'Ni aucune opportunité');

-- ------------------------------------------------ Un prestataire : par les fonctions seulement
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "87a755ec-a606-48ec-a6fe-fb21928fa1ae", "role": "authenticated"}', true);
select is((select count(*) from public.event_needs), 0::bigint, 'Un prestataire ne lit pas la table des besoins');
select is((select count(*) from public.event_proposals), 0::bigint, 'Ni celle des propositions (même celles des autres)');
select throws_ok(
  $$ insert into public.event_proposals (need_id, provider_id, message)
     values ('28a14d7e-d768-4b1e-b1c0-d9c3b65bcdfc', '5e9871a4-357f-4a48-82d4-bf69ba832a06', repeat('a', 50)) $$,
  '42501', null, 'Il ne contourne pas la fonction d’envoi'
);
select throws_ok(
  $$ select public.opportunity_json(n, p) from public.event_needs n, public.provider_profiles p $$,
  '42501', null, 'La fonction interne n’est pas appelable'
);
select is(
  (select array_agg(k order by k) from jsonb_object_keys(
    public.get_opportunity('28a14d7e-d768-4b1e-b1c0-d9c3b65bcdfc')
  ) k),
  array['budget_max', 'budget_min', 'category_id', 'city', 'client_name', 'closes_on', 'created_at',
    'description', 'distance_km', 'event_date', 'event_type', 'guest_range', 'id', 'is_filled', 'is_open',
    'my_proposal', 'proposal_count', 'title'],
  'Il ne reçoit que les champs prévus (ni code postal, ni nombre exact d’invités, ni budget de l’événement)'
);

-- ------------------------------------------------ Aïssatou, organisatrice
select set_config('request.jwt.claims', '{"sub": "ae57538d-15ec-4915-ae3e-dc28f5f33d53", "role": "authenticated"}', true);
select is((select count(*) from public.event_needs), 2::bigint, 'Elle voit ses 2 besoins');
select is((select count(*) from public.event_proposals), 2::bigint, 'Et les 2 propositions reçues');
select throws_ok(
  $$ update public.event_proposals set status = 'declined' $$,
  '42501', null, 'Elle ne modifie pas une proposition directement'
);
select throws_ok(
  $$ delete from public.event_needs $$, '42501', null, 'Un besoin se ferme, il ne se supprime pas'
);
select throws_ok(
  $$ update public.event_needs set event_id = gen_random_uuid() $$,
  '42501', null, 'Un besoin ne change pas d’événement'
);
select throws_ok(
  $$ insert into public.event_needs (event_id, category_id, title, description, closes_on)
     select '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'ad690ce9-1aaf-43b1-92a5-eeec3cfcc99f',
       'Besoin n° ' || i, 'Une description assez longue.', current_date + 5
     from generate_series(1, 10) i $$,
  'P0001', '10 besoins ouverts maximum par événement.', '10 besoins ouverts au plus'
);

-- ------------------------------------------------ Ibrahim, un autre client
select set_config('request.jwt.claims', '{"sub": "14c72e08-5d82-471c-a037-b54d4b29bb4a", "role": "authenticated"}', true);
select is((select count(*) from public.event_needs), 0::bigint, 'Ibrahim ne voit aucun besoin d’Aïssatou');
select is((select count(*) from public.event_proposals), 0::bigint, 'Ni les propositions qu’elle a reçues');
select throws_ok(
  $$ insert into public.event_needs (event_id, category_id, title, description, closes_on)
     values ('4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'ad690ce9-1aaf-43b1-92a5-eeec3cfcc99f',
       'Besoin pirate', 'Une description assez longue.', current_date + 5) $$,
  'P0001', 'Événement introuvable.', 'Ni n’en publie dans son événement'
);

-- ------------------------------------------------ Limites des propositions
-- Les propositions déjà envoyées aujourd'hui (tests de contrat joués sur la même base) ne comptent pas.
reset role;
update public.event_proposals set sent_at = now() - interval '2 days';
set local role authenticated;
-- 11 besoins dans deux événements d'Ibrahim, à Créteil (la ville du DJ).
insert into public.events (type, name, date, city, postal_code, guest_count)
values ('party', 'Fête 1', current_date + 300, 'Créteil', '94000', 20),
       ('party', 'Fête 2', current_date + 300, 'Créteil', '94000', 20);
insert into public.event_needs (event_id, category_id, title, description, closes_on)
select e.id, 'ad690ce9-1aaf-43b1-92a5-eeec3cfcc99f', e.name || ', besoin ' || i,
  'Une description assez longue.', current_date + 5
from public.events e, generate_series(1, 10) i
where e.name = 'Fête 1' or (e.name = 'Fête 2' and i = 1);

select set_config('request.jwt.claims', '{"sub": "87a755ec-a606-48ec-a6fe-fb21928fa1ae", "role": "authenticated"}', true);
create temp table opportunities as
  select (o ->> 'id')::uuid as id, o ->> 'title' as title
  from public.list_opportunities() o where o ->> 'title' like 'Fête%';
select is((select count(*) from opportunities), 11::bigint, 'Le DJ voit les 11 besoins');
select lives_ok(
  $$ select public.send_event_proposal(id, repeat('Bonjour ! ', 6)) from opportunities where title like 'Fête 1%' $$,
  '10 propositions dans la journée : accepté'
);
select throws_ok(
  $$ select public.send_event_proposal(id, repeat('Bonjour ! ', 6)) from opportunities where title like 'Fête 2%' $$,
  'P0001', '10 propositions maximum par jour. Reviens demain.', 'La 11e est refusée'
);

-- ------------------------------------------------ Supprimer son compte
-- (ses réservations à venir l'en empêcheraient)
reset role;
update public.bookings set status = 'cancelled' where provider_id = '5e9871a4-357f-4a48-82d4-bf69ba832a06';
set local role authenticated;
select lives_ok('select public.delete_my_account()', 'Le DJ supprime son compte');
reset role;
select is(
  (select count(*) from public.event_proposals where provider_id = '5e9871a4-357f-4a48-82d4-bf69ba832a06'),
  0::bigint, 'Ses propositions sont effacées'
);
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "14c72e08-5d82-471c-a037-b54d4b29bb4a", "role": "authenticated"}', true);
do $$ begin perform public.delete_my_account(); end $$;
reset role;
select is(
  (select count(*) from public.event_needs n join public.events e on e.id = n.event_id
   where e.client_id = '14c72e08-5d82-471c-a037-b54d4b29bb4a'),
  0::bigint, 'Les besoins d’un client qui supprime son compte aussi'
);

select * from finish();
rollback;
