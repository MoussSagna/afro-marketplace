-- Tests SQL (pgTAP) de « Pourvu » et de ses notifications (25/12/2026).
-- Aïssatou (cliente) : ae57538d-… ; son mariage : 4e8f5c2e-… ; son besoin de DJ : 28a14d7e-… (2 propositions de démo) ;
-- DJ Makossa Vibes : compte 87a755ec-…, profil 5e9871a4-… ; catégorie DJ : ad690ce9-…
begin;
select plan(15);

-- Les tests de contrat joués sur la même base peuvent avoir rempli la file.
delete from public.notifications;
create function pg_temp.queued(p_type text) returns bigint language sql as $$
  select count(*) from public.notifications where type::text = p_type
$$;
create function pg_temp.sign_in(p_user uuid) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p_user, 'role', 'authenticated')::text, true)
$$;

-- Afro Beats by Kofi (compte de54f49c-…) et Aïssatou ont un téléphone ; DJ Makossa Vibes non.
update public.profiles set notification_prefs = jsonb_set(notification_prefs, '{quotes,push}', 'true')
where id in ('ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'de54f49c-e2a5-48b0-8387-51717e83421e');
insert into public.push_devices (token, user_id, platform) values
  ('ExponentPushToken[cliente]', 'ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'ios'),
  ('ExponentPushToken[kofi]', 'de54f49c-e2a5-48b0-8387-51717e83421e', 'ios');

-- ------------------------------------------------ Nouveau besoin → les prestataires concernés
select pg_temp.sign_in('ae57538d-15ec-4915-ae3e-dc28f5f33d53');
set local role authenticated;
insert into public.event_needs (event_id, category_id, title, description, closes_on)
values ('4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'ad690ce9-1aaf-43b1-92a5-eeec3cfcc99f',
  'Un deuxième DJ', 'Pour le brunch du lendemain.', current_date + 5);
reset role;
select cmp_ok(pg_temp.queued('new_need'), '>', 0::bigint, 'Des prestataires sont prévenus');
select is(
  (select count(*) from public.notifications n join public.provider_profiles p on p.user_id = n.user_id
   where not 'ad690ce9-1aaf-43b1-92a5-eeec3cfcc99f'::uuid = any (p.category_ids) or p.status <> 'published'),
  0::bigint, 'Seulement des DJ en ligne'
);
select ok(
  (select bool_and(payload::text not like '%deuxième%' and payload::text not like '%brunch%')
   from public.notifications),
  'Le texte écrit par le client n’est pas dans l’e-mail'
);
select results_eq(
  $$ select user_id from public.notifications where push_status = 'pending' $$,
  $$ values ('de54f49c-e2a5-48b0-8387-51717e83421e'::uuid) $$,
  'Sur le téléphone aussi, pour ceux qui en ont un'
);

set local role authenticated;
insert into public.event_needs (event_id, category_id, title, description, closes_on)
select '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'ad690ce9-1aaf-43b1-92a5-eeec3cfcc99f',
  'Besoin n° ' || i, 'Une description assez longue.', current_date + 5
from generate_series(1, 6) i;
reset role;
select is(
  (select max(c) from (select count(*) c from public.notifications group by user_id) t),
  5::bigint, '5 par personne et par jour au plus'
);

-- ------------------------------------------------ « Pourvu » ne s'écrit pas à la main
set local role authenticated;
select throws_ok(
  $$ update public.event_needs set status = 'filled' where id = '28a14d7e-d768-4b1e-b1c0-d9c3b65bcdfc' $$,
  'P0001', 'Ce besoin n’est pas encore pourvu.', 'Sans devis accepté, pas de « Pourvu »'
);

-- ------------------------------------------------ Proposition → le client, une seule fois
reset role;
delete from public.event_proposals where provider_id = '5e9871a4-357f-4a48-82d4-bf69ba832a06';
select pg_temp.sign_in('87a755ec-a606-48ec-a6fe-fb21928fa1ae');
set local role authenticated;
do $$ begin
  perform public.send_event_proposal('28a14d7e-d768-4b1e-b1c0-d9c3b65bcdfc', repeat('Bonjour ! ', 6));
  perform public.withdraw_event_proposal('28a14d7e-d768-4b1e-b1c0-d9c3b65bcdfc');
  perform public.send_event_proposal('28a14d7e-d768-4b1e-b1c0-d9c3b65bcdfc', repeat('Bonsoir ! ', 6));
end $$;
reset role;
select results_eq(
  $$ select user_id, payload ->> 'providerName' from public.notifications where type = 'new_proposal' $$,
  $$ values ('ae57538d-15ec-4915-ae3e-dc28f5f33d53'::uuid, 'DJ Makossa Vibes') $$,
  'La cliente est prévenue une fois, même si la proposition est retirée puis renvoyée'
);

select is(
  (select push_status::text from public.notifications where type = 'new_proposal'),
  'pending', '… sur son téléphone aussi'
);

-- ------------------------------------------------ Demande, devis, acceptation
delete from public.event_providers
where event_id = '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c' and provider_id = '5e9871a4-357f-4a48-82d4-bf69ba832a06';
select pg_temp.sign_in('ae57538d-15ec-4915-ae3e-dc28f5f33d53');
set local role authenticated;
create temp table t_request on commit drop as
select * from public.request_event_provider_quote(
  '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', '5e9871a4-357f-4a48-82d4-bf69ba832a06', 'wedding', 'individual',
  'Votre proposition nous plaît, on aimerait un devis.'
);
select is(
  (select array_agg(p.provider_id) from public.event_proposals p, t_request r where p.quote_request_id = r.id),
  array['5e9871a4-357f-4a48-82d4-bf69ba832a06'::uuid], 'La demande est notée sur la bonne proposition'
);
select pg_temp.sign_in('87a755ec-a606-48ec-a6fe-fb21928fa1ae');
create temp table t_quote on commit drop as
select * from public.create_quote(
  (select id from t_request), '[{"label": "Soirée", "quantity": 1, "unit_price": 60000}]', 30, current_date + 20
);
select is(
  public.get_opportunity('28a14d7e-d768-4b1e-b1c0-d9c3b65bcdfc') -> 'my_proposal' ->> 'quote_request_id',
  (select id::text from t_request), 'Le prestataire retrouve la demande depuis sa proposition'
);
select pg_temp.sign_in('ae57538d-15ec-4915-ae3e-dc28f5f33d53');
do $$ begin perform public.accept_quote((select id from t_quote), '5 rue Oberkampf, Paris'); end $$;
select is(
  (select status::text from public.event_needs where id = '28a14d7e-d768-4b1e-b1c0-d9c3b65bcdfc'),
  'filled', 'Devis accepté : le besoin est pourvu'
);
select throws_ok(
  $$ update public.event_needs set status = 'open' where id = '28a14d7e-d768-4b1e-b1c0-d9c3b65bcdfc' $$,
  'P0001', 'Ce besoin est fermé : tu ne peux plus le modifier.', 'Un besoin pourvu ne se rouvre pas'
);
reset role;
select results_eq(
  $$ select p.display_name from public.notifications n join public.provider_profiles p on p.user_id = n.user_id
     where n.type = 'need_filled' $$,
  $$ values ('Afro Beats by Kofi') $$,
  'L’autre prestataire est prévenu, pas celui qui est choisi'
);
select is(
  (select push_status::text from public.notifications where type = 'need_filled'),
  'pending', '… sur son téléphone aussi'
);
set local role authenticated;
select throws_ok('select public.notify_event_need_filled()', '42501', null, 'Les fonctions internes sont fermées');

select * from finish();
rollback;
