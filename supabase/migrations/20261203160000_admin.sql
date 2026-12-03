-- S9 : l'administration (A1 à A4).
-- - Seuls les comptes « admin » (actifs) lisent les données d'admin et prennent des décisions ;
-- - chaque décision est écrite dans le journal moderation_actions, jamais modifié ni supprimé ;
-- - les écrans (activité, aperçu des contenus signalés, recherche des comptes) sont assemblés par
--   le code TypeScript partagé avec le faux serveur (utils/adminViews.ts).
-- Erreurs métier : hint = '<statut>:<code>'.

-- ---------------------------------------------------------------- Qui est admin ?
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and 'admin' = any (roles) and status = 'active'
  );
$$;

-- 401 sans session, 403 pour un compte qui n'est pas admin.
create or replace function public.require_admin()
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is null then
    raise exception 'Connecte-toi pour continuer.' using hint = '401:unauthenticated';
  end if;
  if not public.is_admin() then
    raise exception 'Réservé aux admins.' using hint = '403:forbidden';
  end if;
  return (select auth.uid());
end;
$$;

-- Les changements de statut d'un profil prestataire (canChangeProviderStatus).
create or replace function public.can_change_provider_status(
  p_from public.provider_status,
  p_to public.provider_status
)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select (p_from, p_to) in (
    ('draft'::public.provider_status, 'pending_review'::public.provider_status),
    ('pending_review', 'published'), ('pending_review', 'changes_requested'),
    ('pending_review', 'rejected'),
    ('changes_requested', 'pending_review'),
    ('published', 'paused'), ('published', 'suspended'),
    ('paused', 'published'),
    ('suspended', 'published')
  );
$$;

-- ---------------------------------------------------------------- Journal de modération
create type public.moderation_action_type as enum (
  'validate_profile', 'request_changes', 'reject_profile', 'hide_content', 'dismiss_report',
  'suspend_user', 'ban_user', 'reactivate_user'
);
create type public.moderation_target_type as enum (
  'provider', 'review', 'message', 'media', 'user', 'report'
);

create table public.moderation_actions (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null references public.profiles (id),
  action public.moderation_action_type not null,
  target_type public.moderation_target_type not null,
  target_id uuid not null,
  note text,
  created_at timestamptz not null default now()
);
create index moderation_actions_target_idx on public.moderation_actions (target_type, target_id);

alter table public.moderation_actions enable row level security;
-- Écrit seulement par les fonctions ci-dessous ; lu par les admins.
revoke all on public.moderation_actions from anon, authenticated;
grant select on public.moderation_actions to authenticated;
create policy "Les admins lisent le journal" on public.moderation_actions
for select to authenticated using (public.is_admin());

create or replace function public.log_moderation(
  p_admin_id uuid,
  p_action public.moderation_action_type,
  p_target_type public.moderation_target_type,
  p_target_id uuid,
  p_note text
)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.moderation_actions (admin_id, action, target_type, target_id, note, created_at)
  values (p_admin_id, p_action, p_target_type, p_target_id, nullif(p_note, ''), clock_timestamp());
$$;

-- ---------------------------------------------------------------- Lecture par les admins
-- Les admins lisent tout ce qu'il faut pour les écrans A1 à A4. Les messages restent privés :
-- seulement ceux qui ont été signalés (ou modérés).
create policy "Les admins lisent les comptes" on public.profiles
for select to authenticated using (public.is_admin());
create policy "Les admins lisent les profils prestataires" on public.provider_profiles
for select to authenticated using (public.is_admin());
create policy "Les admins lisent les formules" on public.offerings
for select to authenticated using (public.is_admin());
create policy "Les admins lisent les photos" on public.media
for select to authenticated using (public.is_admin());
create policy "Les admins lisent les avis" on public.reviews
for select to authenticated using (public.is_admin());
create policy "Les admins lisent les signalements" on public.reports
for select to authenticated using (public.is_admin());

create or replace function public.is_moderated_message(p_message_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.reports where target_type = 'message' and target_id = p_message_id
  ) or exists (
    select 1 from public.moderation_actions
    where target_type = 'message' and target_id = p_message_id
  );
$$;

create policy "Les admins lisent les messages signalés" on public.messages
for select to authenticated using (public.is_admin() and public.is_moderated_message(id));

-- A1 : les chiffres de la vue d'ensemble.
create or replace function public.admin_overview()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_admin();
  return jsonb_build_object(
    'providers_to_review', (select count(*) from public.provider_profiles where status = 'pending_review'),
    'open_reports', (select count(*) from public.reports where status = 'open'),
    'published_providers', (select count(*) from public.provider_profiles where status = 'published'),
    'users', (select count(*) from public.profiles where status <> 'deleted')
  );
end;
$$;

-- ---------------------------------------------------------------- Statut d'un compte
-- Suspendre (ou bannir) : le compte ne peut plus se connecter et son profil publié sort de la
-- recherche. Réactiver fait l'inverse.
create or replace function public.apply_user_status(p_user_id uuid, p_status public.user_status)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_provider public.provider_profiles;
  v_next public.provider_status := case when p_status = 'active' then 'published' else 'suspended' end;
begin
  update public.profiles set status = p_status where id = p_user_id;
  select * into v_provider from public.provider_profiles where user_id = p_user_id;
  if v_provider.id is not null and public.can_change_provider_status(v_provider.status, v_next) then
    update public.provider_profiles set status = v_next where id = v_provider.id;
  end if;
end;
$$;

-- A4 : suspendre, bannir ou réactiver un compte (avec motif).
create or replace function public.admin_set_user_status(
  p_user_id uuid,
  p_status public.user_status,
  p_note text
)
returns setof public.profiles
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_admin_id uuid := public.require_admin();
  v_user public.profiles;
begin
  select * into v_user from public.profiles where id = p_user_id and status <> 'deleted' for update;
  if v_user.id is null then
    raise exception 'Utilisateur introuvable.' using hint = '404:user_not_found';
  end if;
  if v_user.id = v_admin_id or 'admin' = any (v_user.roles) then
    raise exception 'On ne change pas le statut d’un admin ici.' using hint = '422:cannot_suspend_admin';
  end if;
  if p_status = 'deleted' then
    raise exception 'Statut invalide.' using hint = '400:invalid_input';
  end if;
  if p_status <> v_user.status then
    perform public.apply_user_status(v_user.id, p_status);
    perform public.log_moderation(
      v_admin_id,
      (case p_status when 'active' then 'reactivate_user' when 'banned' then 'ban_user'
        else 'suspend_user' end)::public.moderation_action_type,
      'user', v_user.id, p_note
    );
  end if;
  return query select * from public.profiles where id = v_user.id;
end;
$$;

-- ---------------------------------------------------------------- A2 : valider un profil
create or replace function public.admin_moderate_provider(
  p_provider_id uuid,
  p_decision text,
  p_reason text default null,
  p_is_pro_verified boolean default false
)
returns setof public.provider_profiles
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_admin_id uuid := public.require_admin();
  v_provider public.provider_profiles;
  v_next public.provider_status := case p_decision
    when 'validate' then 'published'
    when 'request_changes' then 'changes_requested'
    else 'rejected' end;
begin
  select * into v_provider from public.provider_profiles where id = p_provider_id for update;
  if v_provider.id is null then
    raise exception 'Prestataire introuvable.' using hint = '404:provider_not_found';
  end if;
  if not public.can_change_provider_status(v_provider.status, v_next) then
    raise exception 'Ce profil n’est pas en attente de validation.' using hint = '409:invalid_status';
  end if;

  if p_decision = 'validate' then
    update public.provider_profiles set
      status = v_next,
      -- Le badge « Pro vérifié » exige un SIRET.
      is_pro_verified = coalesce(p_is_pro_verified, false) and siret is not null,
      rejection_reason = null
    where id = v_provider.id;
    perform public.log_moderation(v_admin_id, 'validate_profile', 'provider', v_provider.id, null);
  else
    update public.provider_profiles set status = v_next, rejection_reason = p_reason
    where id = v_provider.id;
    perform public.log_moderation(
      v_admin_id,
      case when p_decision = 'request_changes' then 'request_changes' else 'reject_profile' end::public.moderation_action_type,
      'provider', v_provider.id, p_reason
    );
  end if;
  return query select * from public.provider_profiles where id = v_provider.id;
end;
$$;

-- ---------------------------------------------------------------- A3 : traiter un signalement
-- Le compte « propriétaire » du contenu signalé (celui qu'on peut suspendre), comme
-- describeReportTarget : l'auteur de l'avis ou du message, le compte du prestataire…
create or replace function public.report_target_owner(
  p_target_type public.report_target_type,
  p_target_id uuid
)
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select case p_target_type
    when 'review' then (select author_id from public.reviews where id = p_target_id)
    when 'message' then (select sender_id from public.messages where id = p_target_id)
    when 'provider' then (select user_id from public.provider_profiles where id = p_target_id)
    when 'media' then (
      select p.user_id from public.media m
      join public.provider_profiles p on p.id = m.provider_id
      where m.id = p_target_id
    )
    when 'user' then (select id from public.profiles where id = p_target_id)
  end;
$$;

create or replace function public.admin_resolve_report(
  p_report_id uuid,
  p_outcome text,
  p_note text default null
)
returns setof public.reports
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_admin_id uuid := public.require_admin();
  v_report public.reports;
  v_owner public.profiles;
  v_provider public.provider_profiles;
begin
  select * into v_report from public.reports where id = p_report_id for update;
  if v_report.id is null then
    raise exception 'Signalement introuvable.' using hint = '404:report_not_found';
  end if;
  if v_report.status <> 'open' then
    raise exception 'Ce signalement est déjà traité.' using hint = '409:already_resolved';
  end if;
  select * into v_owner from public.profiles
  where id = public.report_target_owner(v_report.target_type, v_report.target_id);
  if p_outcome = 'suspend_user' and v_owner.id is null then
    raise exception 'Aucun compte à suspendre pour ce signalement.' using hint = '422:no_owner';
  end if;
  if p_outcome = 'suspend_user' and 'admin' = any (v_owner.roles) then
    raise exception 'On ne suspend pas un compte admin.' using hint = '422:cannot_suspend_admin';
  end if;

  if p_outcome = 'dismiss' then
    perform public.log_moderation(v_admin_id, 'dismiss_report', 'report', v_report.id, p_note);
  elsif p_outcome = 'hide_content' then
    -- Masquer selon le type : avis masqué (la note est recalculée par le trigger, règle n° 8),
    -- message remplacé, photo retirée, profil suspendu, compte suspendu.
    case v_report.target_type
      when 'review' then
        update public.reviews set status = 'hidden', updated_at = clock_timestamp()
        where id = v_report.target_id;
      when 'message' then
        update public.messages set
          body = 'Message masqué par la modération.', updated_at = clock_timestamp()
        where id = v_report.target_id;
      when 'media' then
        delete from public.media where id = v_report.target_id;
      when 'provider' then
        select * into v_provider from public.provider_profiles where id = v_report.target_id;
        if v_provider.id is not null
          and public.can_change_provider_status(v_provider.status, 'suspended') then
          update public.provider_profiles set status = 'suspended' where id = v_provider.id;
        end if;
      when 'user' then
        if v_owner.id is not null then
          perform public.apply_user_status(v_owner.id, 'suspended');
        end if;
    end case;
    perform public.log_moderation(
      v_admin_id, 'hide_content', v_report.target_type::text::public.moderation_target_type,
      v_report.target_id, v_report.details
    );
  else
    perform public.apply_user_status(v_owner.id, 'suspended');
    perform public.log_moderation(
      v_admin_id, 'suspend_user', 'user', v_owner.id, coalesce(p_note, v_report.details)
    );
  end if;

  update public.reports set
    status = case when p_outcome = 'dismiss' then 'dismissed' else 'resolved' end::public.report_status,
    updated_at = clock_timestamp()
  where id = v_report.id
  returning * into v_report;
  return next v_report;
end;
$$;

-- ---------------------------------------------------------------- Droits d'exécution
-- Les fonctions internes (rôle, journal, statut, propriétaire) : appelables seulement par les
-- autres fonctions, jamais directement (pas même par un compte connecté).
revoke execute on function
  public.require_admin(),
  public.log_moderation(uuid, public.moderation_action_type, public.moderation_target_type, uuid, text),
  public.apply_user_status(uuid, public.user_status),
  public.report_target_owner(public.report_target_type, uuid)
from public, anon, authenticated;

revoke execute on function
  public.is_moderated_message(uuid),
  public.admin_overview(),
  public.admin_set_user_status(uuid, public.user_status, text),
  public.admin_moderate_provider(uuid, text, text, boolean),
  public.admin_resolve_report(uuid, text, text)
from public, anon;
-- is_moderated_message sert aux règles de lecture, donc au compte connecté.
grant execute on function
  public.is_moderated_message(uuid),
  public.admin_overview(),
  public.admin_set_user_status(uuid, public.user_status, text),
  public.admin_moderate_provider(uuid, text, text, boolean),
  public.admin_resolve_report(uuid, text, text)
to authenticated;

-- ---------------------------------------------------------------- Renfort (relu en S9)
-- quote_json (S6) accepte une ligne de devis fabriquée de toutes pièces : appelée directement,
-- elle pouvait lire les lignes d'un devis qui n'est pas le sien. Elle ne répond plus que pour
-- un devis réel d'une demande dont on fait partie (la vue my_quote_requests l'appelle ainsi).
create or replace function public.quote_json(p_quote public.quotes)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select to_jsonb(p_quote) || jsonb_build_object('lines', coalesce((
    select jsonb_agg(to_jsonb(l) order by l.position)
    from public.quote_lines l where l.quote_id = p_quote.id
  ), '[]'::jsonb))
  where exists (
    select 1 from public.quotes q
    where q.id = p_quote.id and public.is_quote_request_participant(q.quote_request_id)
  );
$$;
