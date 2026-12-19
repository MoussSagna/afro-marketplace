-- E-mails de notification, PR E2 : ce dont l'Edge Function `envoyer-emails` a besoin (19/12/2026).
--
-- L'Edge Function tourne avec la clé secrète (rôle service_role). Elle fait, à chaque passage :
--   1. claim_notification_emails() : « je prends ces lignes » (au plus 50), avec l'adresse et le prénom
--      de la personne. Une ligne prise est réservée 5 minutes : deux passages en même temps ne peuvent
--      pas envoyer deux fois le même e-mail.
--   2. elle écrit et envoie chaque e-mail (Brevo) ;
--   3. record_notification_email() : « envoyé », « à réessayer », « abandonné » ou « pas d'e-mail ».
-- Ces deux fonctions sont fermées au site et à l'app (anon, authenticated).

alter table public.notifications
  -- Réservée par un passage de l'Edge Function jusqu'à cette heure (ou à réessayer après).
  add column email_locked_until timestamptz;

-- Au-delà de 5 essais, on abandonne (failed). Au-delà de 48 h, l'e-mail n'a plus de sens
-- (« nouvelle demande » reçue 3 jours après) : abandonné aussi. Cela évite aussi d'envoyer d'un coup
-- tout ce qui s'est accumulé avant de poser la clé Brevo.
create or replace function public.claim_notification_emails(p_limit int default 50)
returns table (
  id uuid,
  type public.notification_type,
  payload jsonb,
  created_at timestamptz,
  email_attempts int,
  recipient_email text,
  recipient_first_name text
)
language plpgsql
security definer
set search_path = ''
as $$
#variable_conflict use_column
begin
  -- Trop ancien, ou trop d'essais : abandonné.
  update public.notifications n set
    email_status = 'failed',
    email_error = case when n.email_attempts >= 5 then 'Trop d’essais.' else 'Trop ancien (plus de 48 h).' end,
    email_locked_until = null
  where n.email_status = 'pending'
    and (n.created_at < now() - interval '48 hours' or n.email_attempts >= 5);

  -- Compte qui n'est plus actif (suspendu, supprimé) ou sans adresse : pas d'e-mail.
  update public.notifications n set email_status = 'disabled', email_locked_until = null
  from public.profiles p
  left join auth.users u on u.id = p.id
  where n.user_id = p.id and n.email_status = 'pending'
    and (p.status <> 'active' or coalesce(u.email, '') = '');

  return query
  with picked as (
    select n.id from public.notifications n
    where n.email_status = 'pending'
      and (n.email_locked_until is null or n.email_locked_until < now())
    order by n.created_at
    limit greatest(1, least(coalesce(p_limit, 50), 200))
    for update skip locked
  ),
  claimed as (
    update public.notifications n set
      email_attempts = n.email_attempts + 1,
      email_locked_until = now() + interval '5 minutes'
    from picked
    where n.id = picked.id
    returning n.id, n.user_id, n.type, n.payload, n.created_at, n.email_attempts
  )
  select c.id, c.type, c.payload, c.created_at, c.email_attempts, u.email::text, p.first_name
  from claimed c
  join public.profiles p on p.id = c.user_id
  join auth.users u on u.id = c.user_id
  order by c.created_at;
end;
$$;
revoke execute on function public.claim_notification_emails(int) from public, anon, authenticated;
grant execute on function public.claim_notification_emails(int) to service_role;

-- p_result :
--   sent     : envoyé
--   retry    : erreur passagère (Brevo indisponible…) ; réessayé plus tard, de plus en plus espacé
--   failed   : erreur définitive (adresse refusée…) ; on n'essaie plus
--   disabled : volontairement pas envoyé (adresse de démo…)
create or replace function public.record_notification_email(
  p_id uuid,
  p_result text,
  p_error text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_result not in ('sent', 'retry', 'failed', 'disabled') then
    raise exception 'Résultat inconnu : %', p_result using hint = '400:invalid_result';
  end if;
  update public.notifications n set
    email_status = case p_result
      when 'sent' then 'sent'
      when 'failed' then 'failed'
      when 'disabled' then 'disabled'
      else case when n.email_attempts >= 5 then 'failed' else 'pending' end
    end::public.notification_email_status,
    email_sent_at = case when p_result = 'sent' then now() else n.email_sent_at end,
    email_error = case when p_result = 'sent' then null else left(p_error, 500) end,
    -- Réessai après 5, 10, 15… minutes.
    email_locked_until = case
      when p_result = 'retry' then now() + make_interval(mins => 5 * n.email_attempts)
      else null
    end
  where n.id = p_id and n.email_status = 'pending';
end;
$$;
revoke execute on function public.record_notification_email(uuid, text, text) from public, anon, authenticated;
grant execute on function public.record_notification_email(uuid, text, text) to service_role;
