-- Tests SQL (pgTAP) de l'envoi planifié des e-mails (PR E3, 19/12/2026).
begin;
select plan(6);

select is(
  (select schedule from cron.job where jobname = 'wenzee-envoyer-emails'),
  '* * * * *', 'La tâche « wenzee-envoyer-emails » tourne chaque minute'
);

set local role authenticated;
select throws_ok('select public.request_email_sending()', '42501', null,
  'Fermée au site et à l’app');
reset role;

-- File vide : aucun appel.
select is(public.request_email_sending(), null, 'Aucun e-mail en attente : pas d’appel');

insert into public.notifications (user_id, type, email_status)
values ('ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'new_quote', 'pending');
select is(public.request_email_sending(), null,
  'Adresse et mot de passe absents du coffre-fort (Vault) : pas d’appel');

select vault.create_secret('http://127.0.0.1:9/functions/v1/envoyer-emails', 'envoi_emails_url');
select vault.create_secret('mot-de-passe-de-test', 'envoi_emails_secret');
create temporary table t_call on commit drop as select public.request_email_sending() as id;
select isnt((select id from t_call), null, 'Un e-mail en attente et le coffre-fort rempli : la fonction est appelée');
select results_eq(
  $$ select method::text, url, headers->>'authorization' from net.http_request_queue
     where id = (select id from t_call) $$,
  $$ values ('POST', 'http://127.0.0.1:9/functions/v1/envoyer-emails', 'Bearer mot-de-passe-de-test') $$,
  '… en POST, avec le mot de passe du coffre-fort'
);

select * from finish();
rollback;
