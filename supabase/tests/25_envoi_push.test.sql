-- Tests SQL (pgTAP) de l'envoi des notifications push (PR P2, 24/12/2026).
-- Aïssatou (cliente) : ae57538d-… ; Saveurs de Dakar : compte 4c57866f-…, profil 4b1c53a7-…
begin;
select plan(25);

-- Petits raccourcis de ce fichier.
create function pg_temp.sign_in(p_id text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p_id, 'role', 'authenticated')::text, true);
$$;
create function pg_temp.push_of(p_type text) returns text language sql as $$
  select string_agg(push_status::text, ',' order by created_at) from public.notifications where type::text = p_type;
$$;

-- Le prestataire a un téléphone et accepte les notifications ; la cliente les accepte, sans téléphone.
update public.profiles set notification_prefs = jsonb_set(jsonb_set(jsonb_set(notification_prefs,
  '{quotes,push}', 'true'), '{messages,push}', 'true'), '{bookings,push}', 'true')
where id in ('ae57538d-15ec-4915-ae3e-dc28f5f33d53', '4c57866f-9825-4603-b41e-a352c0a571e9');
insert into public.push_devices (token, user_id, platform) values
  ('ExponentPushToken[tel]', '4c57866f-9825-4603-b41e-a352c0a571e9', 'ios'),
  ('ExponentPushToken[tablette]', '4c57866f-9825-4603-b41e-a352c0a571e9', 'ios');

-- ------------------------------------------------ 1. Une demande de devis
set local role authenticated;
select pg_temp.sign_in('ae57538d-15ec-4915-ae3e-dc28f5f33d53');
create temporary table t_request on commit drop as
select * from public.create_quote_request(
  '4b1c53a7-bc62-4957-8c03-3bbac013d761', 'individual', 'birthday', current_date + 640,
  'Paris', '75011', 'Bonjour, je prépare un anniversaire, êtes-vous disponibles ?'
);
reset role;
select is(pg_temp.push_of('new_request'), 'pending', 'Nouvelle demande : à envoyer sur le téléphone du prestataire');
select is(pg_temp.push_of('new_message'), null, '… une seule notification : le texte de la demande ne compte pas en plus');

-- ------------------------------------------------ 2. Des messages
create temporary table t_conversation on commit drop as
select id from public.conversations where quote_request_id = (select id from t_request);
grant select on t_conversation to authenticated;
set local role authenticated;
select public.send_message((select id from t_conversation), 'Avez-vous reçu ma demande ?');
select public.send_message((select id from t_conversation), 'Je suis disponible demain.');
reset role;
select is(pg_temp.push_of('new_message'), 'pending', 'Deux messages de suite : une seule notification en attente');
select results_eq(
  $$ select user_id, email_status::text, payload->>'senderName', payload ? 'body' from public.notifications
     where type::text = 'new_message' $$,
  $$ values ('4c57866f-9825-4603-b41e-a352c0a571e9'::uuid, 'disabled', 'Aïssatou', false) $$,
  '… pour l’autre personne, sans e-mail, avec le prénom et sans le texte du message'
);
set local role authenticated;
select pg_temp.sign_in('4c57866f-9825-4603-b41e-a352c0a571e9');
select public.send_message((select id from t_conversation), 'Oui, bien reçu !');
reset role;
select is(
  (select count(*) from public.notifications where user_id = 'ae57538d-15ec-4915-ae3e-dc28f5f33d53'),
  0::bigint, 'La cliente n’a pas de téléphone enregistré : rien n’est noté'
);

-- ------------------------------------------------ 3. Interrupteur coupé
update public.profiles set notification_prefs = jsonb_set(notification_prefs, '{quotes,push}', 'false')
where id = '4c57866f-9825-4603-b41e-a352c0a571e9';
set local role authenticated;
select pg_temp.sign_in('ae57538d-15ec-4915-ae3e-dc28f5f33d53');
select public.create_quote_request(
  '4b1c53a7-bc62-4957-8c03-3bbac013d761', 'individual', 'wedding', current_date + 641,
  'Lyon', '69001', 'Bonjour, un mariage à Lyon, êtes-vous disponibles ce jour-là ?');
reset role;
select is(
  (select push_status::text from public.notifications where payload->>'eventCity' = 'Lyon'),
  'disabled', '« Notification » coupée dans Mon compte : rien sur le téléphone'
);

-- ------------------------------------------------ 4. Fermé au site et à l'app
set local role authenticated;
select throws_ok('select * from public.claim_push_notifications()', '42501', null, 'Connecté : impossible de prendre la file');
select throws_ok(
  $$ select public.record_push_notification(gen_random_uuid(), 'sent') $$,
  '42501', null, 'Connecté : impossible de noter un envoi');
select throws_ok('select public.request_push_sending()', '42501', null, 'Connecté : impossible de lancer l’envoi');
reset role;

-- ------------------------------------------------ 5. L'Edge Function prend la file
delete from public.notifications;
insert into public.notifications (id, user_id, type, push_status, email_status, created_at) values
  ('00000000-0000-4000-8000-0000000000b1', '4c57866f-9825-4603-b41e-a352c0a571e9', 'new_request', 'pending', 'pending', now() - interval '2 minutes'),
  ('00000000-0000-4000-8000-0000000000b2', '4c57866f-9825-4603-b41e-a352c0a571e9', 'new_message', 'pending', 'disabled', now() - interval '1 minute'),
  ('00000000-0000-4000-8000-0000000000b3', '4c57866f-9825-4603-b41e-a352c0a571e9', 'new_request', 'pending', 'pending', now() - interval '7 hours'),
  ('00000000-0000-4000-8000-0000000000b4', 'ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'new_quote', 'pending', 'pending', now());
set local role service_role;
create temporary table t_claim on commit drop as select * from public.claim_push_notifications(10);
select is((select count(*) from public.claim_push_notifications(10)), 0::bigint, 'Un 2e passage ne reprend pas les mêmes lignes');
reset role;
select results_eq(
  'select right(id::text, 2), cardinality(tokens) from t_claim order by 1',
  $$ values ('b1', 2), ('b2', 2) $$, 'Elle prend les lignes à envoyer, avec tous les téléphones de la personne'
);
select is((select push_error from public.notifications where id::text like '%b3'),
  'Trop ancien (plus de 6 h).', 'Plus de 6 h : abandonnée');
select is((select push_status::text from public.notifications where id::text like '%b4'),
  'disabled', 'Plus de téléphone : rien à envoyer');
select is((select email_status::text from public.notifications where id::text like '%b3'),
  'pending', 'L’e-mail suit sa propre file');

-- ------------------------------------------------ 6. Noter le résultat
set local role service_role;
select lives_ok(
  $$ select public.record_push_notification('00000000-0000-4000-8000-0000000000b1', 'sent', null, array['ExponentPushToken[tablette]']) $$,
  'Envoyée : notée');
select lives_ok(
  $$ select public.record_push_notification('00000000-0000-4000-8000-0000000000b2', 'retry', 'Expo 503') $$,
  'Erreur passagère : notée');
reset role;
select is((select push_status::text from public.notifications where id::text like '%b1'), 'sent', '… état « sent »');
select results_eq('select token from public.push_devices', $$ values ('ExponentPushToken[tel]') $$,
  'Un téléphone qu’Expo ne connaît plus est oublié');
select ok((select push_status = 'pending' and push_locked_until > now() from public.notifications where id::text like '%b2'),
  'Erreur passagère : à réessayer un peu plus tard');
update public.notifications set push_attempts = 3 where id::text like '%b2';
set local role service_role;
select public.record_push_notification('00000000-0000-4000-8000-0000000000b2', 'retry', 'Expo 503');
reset role;
select is((select push_status::text from public.notifications where id::text like '%b2'), 'failed', 'Après 3 essais : abandonnée');

-- ------------------------------------------------ 7. Appel chaque minute
select is((select schedule from cron.job where jobname = 'wenzee-envoyer-push'), '* * * * *',
  'La tâche « wenzee-envoyer-push » tourne chaque minute');
select is(public.request_push_sending(), null, 'Rien à envoyer : pas d’appel');
update public.notifications set push_status = 'pending', push_attempts = 0, push_locked_until = null
where id::text like '%b2';
select is(public.request_push_sending(), null, 'Coffre-fort vide : pas d’appel');
select vault.create_secret('http://127.0.0.1:9/functions/v1/envoyer-emails', 'envoi_emails_url');
select vault.create_secret('mot-de-passe-de-test', 'envoi_emails_secret');
create temporary table t_call on commit drop as select public.request_push_sending() as id;
select isnt((select id from t_call), null, 'Réglages des e-mails présents : la fonction est appelée');
select is((select url from net.http_request_queue where id = (select id from t_call)),
  'http://127.0.0.1:9/functions/v1/envoyer-push', '… à l’adresse de « envoyer-push »');

select * from finish();
rollback;
