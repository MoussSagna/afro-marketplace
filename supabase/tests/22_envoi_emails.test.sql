-- Tests SQL (pgTAP) des fonctions d'envoi des e-mails (PR E2, 19/12/2026) : prendre la file, noter le résultat.
-- Aïssatou (cliente) : ae57538d-… ; Saveurs de Dakar : compte 4c57866f-…
begin;
select plan(13);

-- Trois notifications à envoyer (posées à la main : les déclencheurs sont testés dans 21_notifications).
insert into public.notifications (id, user_id, type, payload, email_status, created_at) values
  ('00000000-0000-4000-8000-0000000000a1', 'ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'new_quote',
   '{"providerName": "Saveurs de Dakar"}', 'pending', now() - interval '2 minutes'),
  ('00000000-0000-4000-8000-0000000000a2', '4c57866f-9825-4603-b41e-a352c0a571e9', 'new_request',
   '{}', 'pending', now() - interval '1 minute'),
  -- Trop ancienne : abandonnée sans être envoyée.
  ('00000000-0000-4000-8000-0000000000a3', 'ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'new_quote',
   '{}', 'pending', now() - interval '3 days'),
  -- Déjà envoyée : jamais reprise.
  ('00000000-0000-4000-8000-0000000000a4', 'ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'new_quote',
   '{}', 'sent', now());

-- ------------------------------------------------ Fermé au site et à l'app
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "ae57538d-15ec-4915-ae3e-dc28f5f33d53", "role": "authenticated"}', true);
select throws_ok('select * from public.claim_notification_emails()', '42501', null,
  'Connecté : impossible de prendre la file');
select throws_ok(
  $$ select public.record_notification_email('00000000-0000-4000-8000-0000000000a1', 'sent') $$,
  '42501', null, 'Connecté : impossible de marquer un e-mail envoyé');
set local role anon;
select throws_ok('select * from public.claim_notification_emails()', '42501', null,
  'Non connecté : impossible de prendre la file');

-- ------------------------------------------------ L'Edge Function (clé secrète)
set local role service_role;
create temporary table t_claim on commit drop as select * from public.claim_notification_emails(10);
reset role;
select results_eq(
  $$ select id, type::text, recipient_email, recipient_first_name, email_attempts from t_claim order by created_at $$,
  $$ select '00000000-0000-4000-8000-0000000000a1'::uuid, 'new_quote', u.email::text, 'Aïssatou', 1
       from auth.users u where u.id = 'ae57538d-15ec-4915-ae3e-dc28f5f33d53'
     union all
     select '00000000-0000-4000-8000-0000000000a2'::uuid, 'new_request', u.email::text, p.first_name, 1
       from auth.users u join public.profiles p on p.id = u.id where u.id = '4c57866f-9825-4603-b41e-a352c0a571e9' $$,
  'Elle prend les e-mails à envoyer, des plus anciens aux plus récents, avec l’adresse et le prénom'
);
select is(
  (select email_status::text || ' / ' || email_error from public.notifications where id = '00000000-0000-4000-8000-0000000000a3'),
  'failed / Trop ancien (plus de 48 h).', 'Plus de 48 h : abandonné'
);
set local role service_role;
select is((select count(*) from public.claim_notification_emails(10)), 0::bigint,
  'Un 2e passage juste après ne reprend pas les mêmes lignes (réservées 5 minutes)');

select lives_ok(
  $$ select public.record_notification_email('00000000-0000-4000-8000-0000000000a1', 'sent') $$,
  'Envoyé : noté');
select ok(
  (select email_status = 'sent' and email_sent_at is not null and email_locked_until is null
   from public.notifications where id = '00000000-0000-4000-8000-0000000000a1'),
  '… état « sent », heure d’envoi notée');

select lives_ok(
  $$ select public.record_notification_email('00000000-0000-4000-8000-0000000000a2', 'retry', 'Brevo 503') $$,
  'Erreur passagère : à réessayer');
select ok(
  (select email_status = 'pending' and email_error = 'Brevo 503' and email_locked_until > now()
   from public.notifications where id = '00000000-0000-4000-8000-0000000000a2'),
  '… reste à envoyer, mais pas avant 5 minutes');

-- Au 5e essai raté, on abandonne.
update public.notifications set email_attempts = 5 where id = '00000000-0000-4000-8000-0000000000a2';
select public.record_notification_email('00000000-0000-4000-8000-0000000000a2', 'retry', 'Brevo 503');
select is(
  (select email_status::text from public.notifications where id = '00000000-0000-4000-8000-0000000000a2'),
  'failed', 'Après 5 essais : abandonné');

-- Compte suspendu entre-temps : pas d'e-mail.
reset role;
insert into public.notifications (id, user_id, type, email_status)
values ('00000000-0000-4000-8000-0000000000a5', 'ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'booking_confirmed', 'pending');
update public.profiles set status = 'suspended' where id = 'ae57538d-15ec-4915-ae3e-dc28f5f33d53';
set local role service_role;
select is((select count(*) from public.claim_notification_emails(10)), 0::bigint,
  'Compte suspendu : rien à envoyer');
select is(
  (select email_status::text from public.notifications where id = '00000000-0000-4000-8000-0000000000a5'),
  'disabled', '… et la notification passe en « pas d’e-mail »');

select * from finish();
rollback;
