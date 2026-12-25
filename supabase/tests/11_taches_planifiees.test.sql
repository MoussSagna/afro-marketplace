-- Tests SQL (pgTAP) des tâches planifiées (S11, pg_cron).
-- Aïssatou : ae57538d-…
begin;
select plan(6);

select is(
  (select array_agg(jobname order by jobname) from cron.job where jobname like 'wenzee-%'),
  array['wenzee-completer-reservations', 'wenzee-envoyer-emails', 'wenzee-envoyer-push',
        'wenzee-expirer-demandes', 'wenzee-nettoyer-journal-cron', 'wenzee-purger-evenements',
        'wenzee-rappel-lundi']::text[],
  'Les tâches de nuit, les envois chaque minute (e-mails, notifications push) et le rappel du lundi sont planifiés'
);
select is(
  (select count(*) from cron.job where jobname like 'wenzee-%' and active),
  7::bigint, 'Et actives'
);

-- La purge : un événement supprimé il y a plus de 30 jours disparaît, pas un plus récent.
insert into public.events (id, client_id, type, name, date, city, postal_code, guest_count, deleted_at)
values
  ('00000000-0000-4000-8000-0000000000e1', 'ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'birthday',
   'Vieux brouillon', current_date + 60, 'Paris', '75019', 20, now() - interval '31 days'),
  ('00000000-0000-4000-8000-0000000000e2', 'ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'birthday',
   'Supprimé hier', current_date + 60, 'Paris', '75019', 20, now() - interval '1 day');
select lives_ok('select public.purge_deleted_events()', 'La purge tourne');
select is(
  (select array_agg(name order by name) from public.events
   where id in ('00000000-0000-4000-8000-0000000000e1', '00000000-0000-4000-8000-0000000000e2')),
  array['Supprimé hier']::text[], 'Seuls les événements supprimés depuis plus de 30 jours sont effacés'
);

-- Personne ne peut lancer la purge depuis l'appli.
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "ae57538d-15ec-4915-ae3e-dc28f5f33d53", "role": "authenticated"}', true);
select throws_ok('select public.purge_deleted_events()', '42501', null, 'Un compte ne lance pas la purge');
select throws_ok('select * from cron.job', '42501', null, 'Ni ne voit les tâches');
reset role;

select * from finish();
rollback;
