-- Tests SQL (pgTAP) des demandes de devis et de la messagerie (S5).
-- Aïssatou (cliente) : ae57538d-… ; Saveurs de Dakar : compte 4c57866f-…, profil 4b1c53a7-…
begin;
select plan(14);

-- ------------------------------------------------ Non connecté
set local role anon;
select throws_ok('select * from public.quote_requests', '42501', null, 'Non connecté : aucune demande lisible');
select throws_ok('select * from public.my_conversations', '42501', null, 'Non connecté : aucune conversation lisible');

-- ------------------------------------------------ Connectée en Aïssatou
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "ae57538d-15ec-4915-ae3e-dc28f5f33d53", "role": "authenticated"}', true);

select ok((select count(*) from public.quote_requests) > 0, 'Aïssatou voit ses demandes');
select is(
  (select count(*) from public.quote_requests where client_id <> 'ae57538d-15ec-4915-ae3e-dc28f5f33d53'),
  0::bigint, '… et seulement les siennes'
);
select is(
  (select count(*) from public.messages where not public.is_conversation_participant(conversation_id)),
  0::bigint, 'Elle ne lit que les messages de ses conversations'
);
select throws_ok(
  $$ insert into public.messages (conversation_id, sender_id, body)
     select id, 'ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'Contournement' from public.conversations limit 1 $$,
  '42501', null, 'Interdit : écrire un message sans passer par send_message (masquage)'
);
select throws_ok(
  $$ update public.conversations set unread_count_client = 0 $$,
  '42501', null, 'Interdit : modifier une conversation directement'
);
select throws_ok(
  $$ select public.post_message(id, 'ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'x') from public.conversations limit 1 $$,
  '42501', null, 'Interdit : appeler la fonction interne post_message'
);

select results_eq(
  $$ select status::text from public.create_quote_request(
       '4b1c53a7-bc62-4957-8c03-3bbac013d761', 'individual', 'birthday', current_date + 650,
       'Paris', '75011', 'Bonjour, appelez-moi au 06 12 34 56 78 pour en parler, merci !') $$,
  $$ values ('pending') $$,
  'Aïssatou envoie une demande à Saveurs de Dakar'
);
select is(
  (select m.body from public.messages m
   join public.conversations c on c.id = m.conversation_id
   join public.quote_requests r on r.id = c.quote_request_id
   where r.event_date = current_date + 650 and r.client_id = 'ae57538d-15ec-4915-ae3e-dc28f5f33d53'),
  'Bonjour, appelez-moi au [coordonnées masquées] pour en parler, merci !',
  'Le premier message est masqué par la base (règle n° 7)'
);

-- ------------------------------------------------ Connecté en Saveurs de Dakar
select set_config('request.jwt.claims', '{"sub": "4c57866f-9825-4603-b41e-a352c0a571e9", "role": "authenticated"}', true);
select ok(
  exists (select 1 from public.my_quote_requests where side = 'provider' and (request->>'event_date')::date = current_date + 650),
  'Le prestataire voit la demande reçue'
);
select throws_ok(
  $$ select public.create_quote_request(
       '4b1c53a7-bc62-4957-8c03-3bbac013d761', 'individual', 'birthday', current_date + 651,
       'Paris', '75011', 'Une demande à moi-même pour tester la règle numéro 4.') $$,
  'P0001', 'Tu ne peux pas t’envoyer une demande à toi-même.',
  'Règle n° 4 : pas de demande à soi-même'
);
select is(
  (select count(*) from public.quote_requests r
   where r.client_id <> '4c57866f-9825-4603-b41e-a352c0a571e9'
     and r.provider_id <> '4b1c53a7-bc62-4957-8c03-3bbac013d761'),
  0::bigint, 'Le prestataire ne voit que les demandes qui le concernent'
);

-- ------------------------------------------------ Un inconnu (conversation de démo cae62ebb-…)
select set_config('request.jwt.claims', '{"sub": "11111111-1111-4111-8111-111111111111", "role": "authenticated"}', true);
select throws_ok(
  $$ select public.send_message('cae62ebb-e4bb-469b-a9ed-1886157dfa75', 'Bonjour') $$,
  'P0001', 'Conversation introuvable.',
  'On n''écrit pas dans la conversation des autres'
);

select * from finish();
rollback;
