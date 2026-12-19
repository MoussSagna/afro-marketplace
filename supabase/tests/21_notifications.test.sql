-- Tests SQL (pgTAP) de la file des e-mails de notification (PR E1, 19/12/2026).
-- Aïssatou (cliente) : ae57538d-… ; Saveurs de Dakar : compte 4c57866f-…, profil 4b1c53a7-…
begin;
select plan(16);

-- ------------------------------------------------ Le seed n'envoie rien
select is((select count(*) from public.notifications), 0::bigint,
  'Les données de démo ne remplissent pas la file (personne n’est connecté pendant le seed)');

-- ------------------------------------------------ Non connecté
set local role anon;
select throws_ok('select * from public.notifications', '42501', null, 'Non connecté : aucune notification lisible');
select throws_ok(
  $$ select public.queue_notification('ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'new_quote', '{}') $$,
  '42501', null, 'Non connecté : la fonction interne est fermée'
);

-- ------------------------------------------------ 1. Aïssatou envoie une demande
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "ae57538d-15ec-4915-ae3e-dc28f5f33d53", "role": "authenticated"}', true);
select throws_ok(
  $$ select public.queue_notification('ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'new_quote', '{}') $$,
  '42501', null, 'Connecté : la fonction interne reste fermée'
);
select throws_ok(
  $$ insert into public.notifications (user_id, type, email_status)
     values ('ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'new_quote', 'pending') $$,
  '42501', null, 'Interdit : écrire une notification soi-même'
);
create temporary table t_request on commit drop as
select * from public.create_quote_request(
  '4b1c53a7-bc62-4957-8c03-3bbac013d761', 'individual', 'birthday', current_date + 640,
  'Paris', '75011', 'Bonjour, je prépare un anniversaire, êtes-vous disponibles ?'
);
grant select on t_request to authenticated;

reset role;
select results_eq(
  $$ select n.type::text, n.email_status::text, n.payload->>'clientFirstName', n.payload->>'eventCity'
     from public.notifications n where n.payload->>'quoteRequestId' = (select id::text from t_request) $$,
  $$ values ('new_request', 'pending', 'Aïssatou', 'Paris') $$,
  'Nouvelle demande : le prestataire est prévenu, e-mail à envoyer'
);
select is(
  (select user_id from public.notifications where type = 'new_request'),
  '4c57866f-9825-4603-b41e-a352c0a571e9'::uuid, '… sur le compte du prestataire'
);

-- ------------------------------------------------ 2. Saveurs de Dakar envoie un devis
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "4c57866f-9825-4603-b41e-a352c0a571e9", "role": "authenticated"}', true);
select is(
  (select count(*) from public.notifications where user_id = 'ae57538d-15ec-4915-ae3e-dc28f5f33d53'),
  0::bigint, 'Le prestataire ne lit pas les notifications de la cliente'
);
create temporary table t_quote on commit drop as
select * from public.create_quote(
  (select id from t_request),
  '[{"label": "Buffet", "quantity": 40, "unit_price": 2500}]', 30, current_date + 20
);
grant select on t_quote to authenticated;

reset role;
select results_eq(
  $$ select n.user_id, n.email_status::text, (n.payload->>'totalAmount')::int, n.payload->>'providerName'
     from public.notifications n where n.type = 'new_quote' $$,
  $$ values ('ae57538d-15ec-4915-ae3e-dc28f5f33d53'::uuid, 'pending', 100000, 'Saveurs de Dakar') $$,
  'Nouveau devis : la cliente est prévenue (montant en centimes)'
);

-- ------------------------------------------------ 3. Aïssatou lit ses notifications et accepte
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "ae57538d-15ec-4915-ae3e-dc28f5f33d53", "role": "authenticated"}', true);
select is(
  (select array_agg(type::text) from public.notifications),
  array['new_quote'], 'La cliente lit ses notifications, et seulement les siennes'
);
select throws_ok(
  $$ update public.notifications set email_status = 'sent' $$,
  '42501', null, 'Interdit : changer l’état d’envoi'
);
select lives_ok(
  $$ select public.accept_quote((select id from t_quote), '12 rue de la Roquette, 75011 Paris') $$,
  'La cliente accepte le devis'
);

reset role;
select results_eq(
  $$ select n.type::text, n.user_id, n.email_status::text from public.notifications n
     where n.payload ? 'bookingId' order by n.type $$,
  $$ values ('quote_accepted', '4c57866f-9825-4603-b41e-a352c0a571e9'::uuid, 'pending'),
            ('booking_confirmed', 'ae57538d-15ec-4915-ae3e-dc28f5f33d53'::uuid, 'pending') $$,
  'Réservation confirmée : le prestataire ET la cliente sont prévenus'
);

-- ------------------------------------------------ 4. Interrupteur « E-mail » coupé dans Mon compte
update public.profiles
set notification_prefs = jsonb_set(notification_prefs, '{quotes,email}', 'false')
where id = '4c57866f-9825-4603-b41e-a352c0a571e9';

set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "ae57538d-15ec-4915-ae3e-dc28f5f33d53", "role": "authenticated"}', true);
select lives_ok(
  $$ select public.create_quote_request(
       '4b1c53a7-bc62-4957-8c03-3bbac013d761', 'individual', 'wedding', current_date + 641,
       'Lyon', '69001', 'Bonjour, un mariage à Lyon, êtes-vous disponibles ce jour-là ?') $$,
  'Une 2e demande au même prestataire'
);

reset role;
select is(
  (select email_status::text from public.notifications where type = 'new_request' and payload->>'eventCity' = 'Lyon'),
  'disabled', 'E-mails « Demandes et devis » coupés : la notification reste, sans e-mail'
);

-- ------------------------------------------------ 5. Suppression du compte (RGPD)
update public.profiles set status = 'deleted' where id = 'ae57538d-15ec-4915-ae3e-dc28f5f33d53';
select is(
  (select count(*) from public.notifications where user_id = 'ae57538d-15ec-4915-ae3e-dc28f5f33d53'),
  0::bigint, 'Compte supprimé : ses notifications sont effacées'
);

select * from finish();
rollback;
