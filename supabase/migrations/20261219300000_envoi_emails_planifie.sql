-- E-mails de notification, PR E3 : la base appelle l'Edge Function `envoyer-emails` chaque minute (19/12/2026).
--
-- pg_cron (déjà là depuis S11) lance chaque minute `request_email_sending()`, qui appelle la fonction
-- par HTTP avec pg_net. L'adresse de la fonction et son mot de passe ne sont PAS dans le dépôt : ils
-- sont rangés dans le coffre-fort de Supabase (Vault), une fois par projet, par Mouss :
--
--   select vault.create_secret('https://<ref>.supabase.co/functions/v1/envoyer-emails', 'envoi_emails_url');
--   select vault.create_secret('<le même mot de passe que ENVOI_EMAILS_SECRET>', 'envoi_emails_secret');
--
-- Tant qu'ils manquent (base locale, CI, projet pas encore réglé), la tâche ne fait rien. Elle ne fait rien
-- non plus quand aucun e-mail n'attend : pas d'appel inutile chaque minute.

create extension if not exists pg_net with schema extensions;

create or replace function public.request_email_sending()
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_url text;
  v_secret text;
begin
  if not exists (
    select 1 from public.notifications
    where email_status = 'pending' and (email_locked_until is null or email_locked_until < now())
  ) then
    return null;
  end if;
  select decrypted_secret into v_url from vault.decrypted_secrets where name = 'envoi_emails_url';
  select decrypted_secret into v_secret from vault.decrypted_secrets where name = 'envoi_emails_secret';
  if coalesce(v_url, '') = '' or coalesce(v_secret, '') = '' then
    return null;
  end if;
  -- pg_net envoie la requête après la transaction, sans attendre la réponse ; renvoie son numéro.
  return net.http_post(
    url := v_url,
    headers := jsonb_build_object(
      'content-type', 'application/json',
      'authorization', 'Bearer ' || v_secret
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 30000
  );
end;
$$;
revoke execute on function public.request_email_sending() from public, anon, authenticated;

select cron.schedule('wenzee-envoyer-emails', '* * * * *', 'select public.request_email_sending()');

-- Une tâche chaque minute laisse 1 440 lignes par jour dans le journal de pg_cron : on garde 7 jours.
select cron.schedule(
  'wenzee-nettoyer-journal-cron', '30 0 * * *',
  $$delete from cron.job_run_details where end_time < now() - interval '7 days'$$
);
