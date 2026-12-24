-- Tests SQL (pgTAP) du planificateur d'événements (S8).
-- Aïssatou (cliente) : ae57538d-… ; Saveurs de Dakar : compte 4c57866f-…, profil 4b1c53a7-…
-- « Mariage de Aïssatou » : 4e8f5c2e-… ; DJ Makossa Vibes (publié) : 5e9871a4-… ;
-- Saveurs du Bénin (brouillon) : 64590a98-…
begin;
select plan(23);

-- ------------------------------------------------ Non connecté
set local role anon;
select throws_ok('select * from public.events', '42501', null, 'Non connecté : aucun événement lisible');
select throws_ok('select * from public.event_providers', '42501', null, 'Non connecté : aucun prestataire d’événement');
select throws_ok('select * from public.my_events', '42501', null, 'Non connecté : vue my_events fermée');
select throws_ok(
  $$ select public.request_event_provider_quote(
       '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', '5e9871a4-357f-4a48-82d4-bf69ba832a06', 'wedding',
       'individual', 'Bonjour, pouvez-vous nous faire un devis ?') $$,
  '42501', null, 'Non connecté : pas de demande depuis un événement'
);

-- ------------------------------------------------ Connectée en Aïssatou
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "ae57538d-15ec-4915-ae3e-dc28f5f33d53", "role": "authenticated"}', true);
select is(
  (select jsonb_array_length(providers) from public.my_events where id = '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c'),
  4, 'Son mariage de démo et ses 4 prestataires'
);
select is(
  (select count(*) from public.events where client_id <> 'ae57538d-15ec-4915-ae3e-dc28f5f33d53'),
  0::bigint, 'Elle ne voit que ses événements'
);
select throws_ok(
  $$ insert into public.events (type, name, date, city, postal_code, guest_count)
     values ('party', 'Hier', current_date - 1, 'Paris', '75011', 10) $$,
  'P0001', 'Choisis une date à venir', 'Date passée refusée par la base'
);
select lives_ok(
  $$ insert into public.events (type, name, date, city, postal_code, guest_count)
     values ('party', 'Ce soir', current_date, 'Paris', '75011', 10) $$,
  'Aujourd’hui est accepté'
);
select throws_ok(
  $$ insert into public.events (client_id, type, name, date, city, postal_code, guest_count)
     values ('14c72e08-5d82-471c-a037-b54d4b29bb4a', 'party', 'Pirate', current_date + 3, 'Paris', '75011', 10) $$,
  '42501', null, 'Interdit : créer un événement au nom de quelqu’un d’autre'
);
select throws_ok(
  $$ delete from public.events $$,
  '42501', null, 'Interdit : effacer vraiment un événement (suppression douce seulement)'
);
select throws_ok(
  $$ insert into public.event_providers (event_id, provider_id)
     values ('4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', '4b1c53a7-bc62-4957-8c03-3bbac013d761') $$,
  'P0001', 'Ce prestataire est déjà dans l’événement.', 'Pas de doublon'
);
select throws_ok(
  $$ insert into public.event_providers (event_id, provider_id)
     values ('4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', '64590a98-ba51-41f8-a1c6-36ddceaaf21a') $$,
  'P0001', 'Prestataire introuvable.', 'Seulement des prestataires publiés'
);
select throws_ok(
  $$ update public.event_providers set retained = true $$,
  '42501', null, 'Interdit : retenir sans passer par set_event_provider_retained'
);
select throws_ok(
  $$ select public.set_event_provider_retained(
       '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', '4b1c53a7-bc62-4957-8c03-3bbac013d761', true) $$,
  'P0001', 'Tu pourras retenir ce prestataire une fois son devis reçu.',
  'Retenir exige un devis reçu (demande encore en attente)'
);
select throws_ok(
  $$ select public.request_event_quote(
       '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', '4b1c53a7-bc62-4957-8c03-3bbac013d761', 'wedding',
       'Bonjour, pouvez-vous nous faire un devis ?') $$,
  'P0001', 'Une demande de devis est déjà en cours.', 'Pas de deuxième demande en cours'
);
-- Demande de devis depuis la page « Demander un devis » (20/12/2026) : request_event_provider_quote.
select throws_ok(
  $$ select public.request_event_provider_quote(
       '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', '4b1c53a7-bc62-4957-8c03-3bbac013d761', 'wedding',
       'individual', 'Bonjour, pouvez-vous nous faire un devis ?') $$,
  'P0001', 'Une demande de devis est déjà en cours.', 'Page de demande : pas de deuxième demande en cours'
);
select throws_ok(
  $$ select public.request_event_provider_quote(
       '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', '64590a98-ba51-41f8-a1c6-36ddceaaf21a', 'wedding',
       'individual', 'Bonjour, pouvez-vous nous faire un devis ?') $$,
  'P0001', null, 'Page de demande : prestataire non publié refusé'
);
select lives_ok(
  $$ select public.request_event_provider_quote(
       '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', '5e9871a4-357f-4a48-82d4-bf69ba832a06', 'wedding',
       'business', 'Bonjour, pouvez-vous nous faire un devis pour la soirée ?', null, 60) $$,
  'Page de demande : un prestataire hors de l’événement peut être contacté'
);
select is(
  (select r.guest_count || ' ' || r.client_type || ' ' || r.event_city
     from public.event_providers l join public.quote_requests r on r.id = l.quote_request_id
     where l.event_id = '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c'
       and l.provider_id = '5e9871a4-357f-4a48-82d4-bf69ba832a06'),
  '60 business Paris', '… il est ajouté à l’événement avec sa demande (lieu repris, invités ajustés)'
);
update public.events set deleted_at = now() where id = '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c';
select is(
  (select count(*) from public.my_events where id = '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c' and deleted_at is not null),
  1::bigint, 'Suppression douce : l’événement est toujours là, marqué supprimé'
);

-- ------------------------------------------------ Connecté en Saveurs de Dakar
select set_config('request.jwt.claims', '{"sub": "4c57866f-9825-4603-b41e-a352c0a571e9", "role": "authenticated"}', true);
select is(
  (select count(*) from public.my_events where id = '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c'),
  0::bigint, 'Un prestataire ne voit pas l’événement d’une cliente, même s’il y figure'
);
select throws_ok(
  $$ insert into public.event_providers (event_id, provider_id)
     values ('72047550-16c2-4838-b52c-761d505e2e52', '5e9871a4-357f-4a48-82d4-bf69ba832a06') $$,
  'P0001', 'Événement introuvable.', 'Il ne peut rien ajouter à l’événement d’une autre'
);
select throws_ok(
  $$ select public.set_event_provider_retained(
       '72047550-16c2-4838-b52c-761d505e2e52', '5e9871a4-357f-4a48-82d4-bf69ba832a06', true) $$,
  'P0001', 'Événement introuvable.', '… ni retenir à sa place'
);

select * from finish();
rollback;
