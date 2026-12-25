-- Tests SQL (pgTAP) de l'e-mail du lundi (25/12/2026) : quand il part, à qui, et ce qu'il contient.
-- Aïssatou (cliente) : ae57538d-… ; « Mariage de Aïssatou » : 4e8f5c2e-… ; Ibrahim (client) : 14c72e08-…
-- Lundi 4 janvier 2027, 8 h à Paris = 7 h UTC. Lundi 5 juillet 2027, 8 h à Paris = 6 h UTC (heure d'été).
begin;
select plan(18);

select is(
  (select schedule from cron.job where jobname = 'wenzee-rappel-lundi'),
  '0 6,7 * * 1', 'La tâche passe le lundi à 6 h et 7 h UTC'
);

-- Point de départ connu, quelle que soit la démo.
delete from public.event_checklists;
delete from public.notifications;
update public.events set date = '2027-03-10' where id = '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c';
insert into public.event_checklists (event_id) values ('4e8f5c2e-a4d8-4942-bce1-ef93d486df8c');
insert into public.event_tasks (event_id, label, due_on, due_offset, template_key, done, position) values
  ('4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Dans 7 jours', '2027-01-11', null, null, null, 1),
  ('4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Dans 8 jours', '2027-01-12', null, null, null, 2),
  ('4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'En retard', '2027-01-03', null, null, null, 3),
  ('4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Dès que possible', null, '3m', null, null, 4),
  ('4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Sans date', null, null, null, null, 5),
  ('4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Cochée par elle', '2027-01-03', null, null, true, 6),
  ('4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Budget (coché tout seul)', '2027-01-03', null, 'budget', null, 7),
  ('4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Invités (décochée par elle)', '2027-01-04', null, 'guest-list', false, 8);

-- ------------------------------------------------ Quand
select is(public.queue_weekly_task_emails('2027-01-04 06:00Z'), 0, 'Lundi, 7 h à Paris : trop tôt');
select is(public.queue_weekly_task_emails('2027-01-04 08:00Z'), 0, 'Lundi, 9 h : trop tard');
select is(public.queue_weekly_task_emails('2027-01-05 07:00Z'), 0, 'Mardi, 8 h : pas le bon jour');
select is(public.queue_weekly_task_emails('2027-01-04 07:00Z'), 1, 'Lundi, 8 h : un e-mail');
select is(public.queue_weekly_task_emails('2027-01-04 07:30Z'), 0, 'Jamais deux fois la même semaine');

-- ------------------------------------------------ Quoi
select results_eq(
  $$ select user_id::text, email_status::text, push_status::text from public.notifications $$,
  $$ values ('ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'pending', 'disabled') $$,
  'Pour Aïssatou, par e-mail seulement'
);
select results_eq(
  $$ select t ->> 'label' from public.notifications n,
       jsonb_array_elements(n.payload -> 'events' -> 0 -> 'tasks') with ordinality as x (t, i) order by i $$,
  array['En retard', 'Dès que possible', 'Invités (décochée par elle)', 'Dans 7 jours'],
  'Ce qui presse, dans l’ordre de l’onglet, sans ce qui est fait'
);
select is(
  (select payload ->> 'day' from public.notifications), '2027-01-04', 'Avec le jour de l’envoi'
);
select unalike(
  (select payload::text from public.notifications), '%1500000%', 'Sans le montant du budget'
);

-- ------------------------------------------------ Semaine suivante, heure d'été, événement passé
select is(public.queue_weekly_task_emails('2027-01-11 07:00Z'), 1, 'Le lundi suivant : un nouvel e-mail');
update public.events set date = '2027-09-10' where id = '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c';
select is(public.queue_weekly_task_emails('2027-07-05 06:00Z'), 1, 'En été, 8 h à Paris = 6 h UTC');
update public.events set date = '2027-07-11' where id = '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c';
select is(public.queue_weekly_task_emails('2027-07-12 06:00Z'), 0, 'Événement passé : rien');

-- ------------------------------------------------ Coupé, ou rien à faire
update public.events set date = '2027-09-10' where id = '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c';
update public.profiles
set notification_prefs = notification_prefs || '{"checklist": {"email": false, "push": false, "sms": false}}'
where id = 'ae57538d-15ec-4915-ae3e-dc28f5f33d53';
select is(public.queue_weekly_task_emails('2027-07-12 06:00Z'), 0, 'Rappel coupé : rien');
update public.profiles
set notification_prefs = notification_prefs || '{"checklist": {"email": true, "push": false, "sms": false}}'
where id = 'ae57538d-15ec-4915-ae3e-dc28f5f33d53';
update public.event_tasks set done = true;
select is(public.queue_weekly_task_emails('2027-07-12 06:00Z'), 0, 'Tout est fait : rien');

-- ------------------------------------------------ Fermé au site et à l'app
set local role authenticated;
select throws_ok('select public.queue_weekly_task_emails()', '42501', null, 'Le site ne le lance pas');
select throws_ok(
  $$ select public.event_checklist_facts('4e8f5c2e-a4d8-4942-bce1-ef93d486df8c') $$,
  '42501', null, 'Ni ne lit les faits d’un événement sans passer par event_checklist()'
);
select throws_ok(
  $$ select public.event_task_auto_done('budget', '{}') $$, '42501', null, 'Fonction interne'
);

select * from finish();
rollback;
