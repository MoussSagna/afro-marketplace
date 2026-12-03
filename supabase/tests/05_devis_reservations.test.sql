-- Tests SQL (pgTAP) des devis et réservations (S6).
-- Aïssatou (cliente) : ae57538d-… ; Saveurs de Dakar : compte 4c57866f-…, profil 4b1c53a7-…
begin;
select plan(13);

-- ------------------------------------------------ Outils (comme le code TypeScript)
select is(public.format_price(350050), U&'3\202F500,50\00A0€', 'format_price : comme formatPrice (fr-FR)');
select is(public.cancellation_refund_percent('moderate', 20, 'client'), 50, 'Règle n° 9 : 50 % à 20 jours (modérée)');
select is(public.cancellation_refund_percent('strict', 3, 'provider'), 100, 'Annulé par le prestataire : 100 %');
select is(
  (select count(*) from public.bookings b
   where b.status = 'confirmed' and public.should_mask_contact_details(b.quote_request_id)),
  0::bigint, 'Règle n° 7 : plus de masquage une fois la réservation confirmée'
);

-- ------------------------------------------------ Non connecté
set local role anon;
select throws_ok('select * from public.bookings', '42501', null, 'Non connecté : aucune réservation lisible');
select throws_ok('select public.complete_past_bookings()', '42501', null, 'Non connecté : aucune fonction de réservation');

-- ------------------------------------------------ Connectée en Aïssatou
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "ae57538d-15ec-4915-ae3e-dc28f5f33d53", "role": "authenticated"}', true);
select ok((select count(*) from public.bookings) > 0, 'Aïssatou voit ses réservations');
select is(
  (select count(*) from public.bookings where client_id <> 'ae57538d-15ec-4915-ae3e-dc28f5f33d53'),
  0::bigint, '… et seulement les siennes'
);
select is(
  (select count(*) from public.quotes where not public.is_quote_request_participant(quote_request_id)),
  0::bigint, 'Elle ne lit que les devis de ses demandes'
);
select throws_ok(
  $$ update public.quotes set total_amount = 1 $$,
  '42501', null, 'Interdit : modifier un devis'
);
select throws_ok(
  $$ insert into public.bookings (quote_id, quote_request_id, client_id, provider_id, event_date,
       event_address, total_amount, deposit_amount, cancellation_policy)
     select q.id, q.quote_request_id, 'ae57538d-15ec-4915-ae3e-dc28f5f33d53',
       '4b1c53a7-bc62-4957-8c03-3bbac013d761', current_date + 10, 'Paris', 1, 0, 'flexible'
     from public.quotes q limit 1 $$,
  '42501', null, 'Interdit : créer une réservation sans accepter de devis (règle n° 5)'
);
select throws_ok(
  $$ select public.create_quote(
       (select id from public.quote_requests limit 1),
       '[{"label": "Gratuit", "quantity": 1, "unit_price": 0}]', 0, current_date + 10) $$,
  'P0001', 'Demande introuvable.', 'Une cliente ne peut pas envoyer de devis sur sa propre demande'
);

-- ------------------------------------------------ Connecté en Saveurs de Dakar
select set_config('request.jwt.claims', '{"sub": "4c57866f-9825-4603-b41e-a352c0a571e9", "role": "authenticated"}', true);
select is(
  (select count(*) from public.bookings
   where provider_id <> '4b1c53a7-bc62-4957-8c03-3bbac013d761'
     and client_id <> '4c57866f-9825-4603-b41e-a352c0a571e9'),
  0::bigint, 'Le prestataire ne voit que les réservations qui le concernent'
);

select * from finish();
rollback;
