-- S11 : les tâches planifiées (pg_cron). Jusqu'ici, ces mises à jour se faisaient seulement juste avant
-- une lecture (comme le faux serveur) ; la base les fait maintenant aussi chaque nuit, même si personne
-- n'ouvre l'appli. Heures en UTC (1 h du matin à Paris en hiver, 2 h en été).

create extension if not exists pg_cron with schema pg_catalog;
grant usage on schema cron to postgres;

-- ---------------------------------------------------------------- Purge des événements supprimés
-- Un événement supprimé (deleted_at) reste restaurable 30 jours, puis il est effacé pour de bon
-- (ses prestataires avec lui ; les demandes de devis envoyées, elles, restent).
create or replace function public.purge_deleted_events()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.events where deleted_at < now() - interval '30 days';
$$;
revoke execute on function public.purge_deleted_events() from public, anon, authenticated;


-- ---------------------------------------------------------------- Les tâches
-- cron.schedule(nom, …) remplace une tâche du même nom : relancer la migration ne crée pas de doublon.
select cron.schedule(
  'wenzee-completer-reservations', '5 0 * * *', 'select public.complete_past_bookings()'
);
select cron.schedule(
  'wenzee-expirer-demandes', '10 0 * * *', 'select public.expire_stale_quote_requests()'
);
select cron.schedule(
  'wenzee-purger-evenements', '20 0 * * *', 'select public.purge_deleted_events()'
);
