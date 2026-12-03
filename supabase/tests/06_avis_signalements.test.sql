-- Tests SQL (pgTAP) des avis et signalements (S7).
-- Aïssatou (cliente) : ae57538d-… ; Saveurs de Dakar : compte 4c57866f-…, profil 4b1c53a7-…
begin;
select plan(17);

-- ------------------------------------------------ Note du prestataire (règle n° 8)
select is(
  (select count(*) from public.provider_profiles p
   where p.rating_count <> (select count(*) from public.reviews r
                            where r.provider_id = p.id and r.status = 'published')),
  0::bigint, 'Chaque prestataire compte exactement ses avis publiés'
);
create temp table dakar_before as
  select rating_count from public.provider_profiles where id = '4b1c53a7-bc62-4957-8c03-3bbac013d761';
update public.reviews set status = 'hidden'
where id = (select id from public.reviews
            where provider_id = '4b1c53a7-bc62-4957-8c03-3bbac013d761' and status = 'published' limit 1);
select is(
  (select rating_count from public.provider_profiles where id = '4b1c53a7-bc62-4957-8c03-3bbac013d761'),
  (select rating_count - 1 from dakar_before),
  'Un avis masqué ne compte plus : la note est recalculée par le trigger'
);

-- ------------------------------------------------ Non connecté
set local role anon;
select throws_ok('select * from public.reviews', '42501', null, 'Non connecté : la table des avis est fermée (vue public_reviews)');
select throws_ok('select * from public.reports', '42501', null, 'Non connecté : aucun signalement lisible');
select throws_ok(
  $$ select public.create_review(gen_random_uuid(), 5) $$,
  '42501', null, 'Non connecté : impossible de laisser un avis'
);

-- ------------------------------------------------ Connectée en Aïssatou
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "ae57538d-15ec-4915-ae3e-dc28f5f33d53", "role": "authenticated"}', true);
create temp table past_booking as
  select b.id from public.bookings b
  where b.event_date < current_date and b.status in ('confirmed', 'completed')
    and not exists (select 1 from public.reviews r where r.booking_id = b.id)
  limit 1;
select lives_ok(
  $$ select public.create_review((select id from past_booking), 5, null, 'Parfait !') $$,
  'Aïssatou laisse un avis sur sa réservation passée (règle n° 6)'
);
select throws_ok(
  $$ select public.create_review((select id from past_booking), 4) $$,
  'P0001', 'Tu as déjà laissé un avis pour cette réservation.', 'Un seul avis par réservation'
);
select is(
  (select count(*) from public.reviews where author_id <> 'ae57538d-15ec-4915-ae3e-dc28f5f33d53'),
  0::bigint, 'Elle ne relit que ses propres avis'
);
select throws_ok(
  $$ insert into public.reviews (booking_id, author_id, provider_id, rating)
     select id, 'ae57538d-15ec-4915-ae3e-dc28f5f33d53', '4b1c53a7-bc62-4957-8c03-3bbac013d761', 5
     from past_booking $$,
  '42501', null, 'Interdit : écrire un avis sans passer par create_review'
);
select throws_ok(
  $$ update public.reviews set rating = 5 $$,
  '42501', null, 'Interdit : modifier sa note après coup'
);
select lives_ok(
  $$ insert into public.reports (target_type, target_id, reason, details)
     values ('provider', '4b1c53a7-bc62-4957-8c03-3bbac013d761', 'spam', 'Test') $$,
  'Elle peut signaler un contenu'
);
select throws_ok(
  $$ insert into public.reports (reporter_id, target_type, target_id, reason)
     values ('4c57866f-9825-4603-b41e-a352c0a571e9', 'provider', gen_random_uuid(), 'spam') $$,
  '42501', null, 'Interdit : signaler au nom de quelqu’un d’autre'
);
select throws_ok(
  $$ update public.reports set status = 'resolved' $$,
  '42501', null, 'Interdit : traiter un signalement (réservé à l’admin)'
);
select is(
  (select count(*) from public.reports where reporter_id <> 'ae57538d-15ec-4915-ae3e-dc28f5f33d53'),
  0::bigint, 'Elle ne relit que ses propres signalements'
);

-- ------------------------------------------------ Connecté en Saveurs de Dakar
select set_config('request.jwt.claims', '{"sub": "4c57866f-9825-4603-b41e-a352c0a571e9", "role": "authenticated"}', true);
select ok(
  (select count(*) from public.my_received_reviews) > 0
  and (select count(*) from public.my_received_reviews
       where review ->> 'provider_id' <> '4b1c53a7-bc62-4957-8c03-3bbac013d761') = 0,
  'Le prestataire lit les avis qu’il a reçus, et seulement eux (masqués compris)'
);
select throws_ok(
  $$ select public.reply_to_review(
       (select id from public.reviews where provider_id <> public.my_provider_id() limit 1), 'Merci') $$,
  'P0001', 'Avis introuvable.', 'Il ne répond pas aux avis des autres'
);
select is(
  (select count(*) from public.reviews
   where provider_id <> '4b1c53a7-bc62-4957-8c03-3bbac013d761'),
  0::bigint, 'Il ne lit dans la table que ses avis reçus'
);

select * from finish();
rollback;
