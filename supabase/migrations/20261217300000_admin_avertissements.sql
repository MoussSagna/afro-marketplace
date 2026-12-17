-- A3 bis (17/12/2026) : « Avertir l'auteur » d'un contenu signalé.
-- - L'admin écrit un message ; la personne le lit à sa prochaine visite (« J'ai compris ») ;
-- - l'avertissement est inscrit au journal (action warn_user, visible sur la fiche du compte) ;
-- - option : masquer aussi le contenu signalé. Le signalement passe à « traité ».
-- Erreurs métier : hint = '<statut>:<code>'.

alter type public.moderation_action_type add value if not exists 'warn_user';

-- ---------------------------------------------------------------- Les avertissements
create table public.user_warnings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  admin_id uuid not null references public.profiles (id),
  report_id uuid references public.reports (id) on delete set null,
  message text not null check (char_length(message) between 10 and 1000),
  created_at timestamptz not null default now(),
  acknowledged_at timestamptz
);
create index user_warnings_pending_idx on public.user_warnings (user_id)
where acknowledged_at is null;

alter table public.user_warnings enable row level security;
-- Écrit seulement par les fonctions ci-dessous ; chacun lit les siens, les admins lisent tout.
revoke all on public.user_warnings from anon, authenticated;
grant select on public.user_warnings to authenticated;
create policy "Chacun lit ses avertissements" on public.user_warnings
for select to authenticated using (user_id = (select auth.uid()) or public.is_admin());

-- « J'ai compris » : l'avertissement ne s'affiche plus.
create or replace function public.acknowledge_warning(p_warning_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
begin
  if v_user_id is null then
    raise exception 'Connecte-toi pour continuer.' using hint = '401:unauthenticated';
  end if;
  update public.user_warnings set acknowledged_at = coalesce(acknowledged_at, clock_timestamp())
  where id = p_warning_id and user_id = v_user_id;
  if not found then
    raise exception 'Avertissement introuvable.' using hint = '404:warning_not_found';
  end if;
end;
$$;

-- ---------------------------------------------------------------- Masquer un contenu signalé
-- Sorti de admin_resolve_report (20261209120000_comptes_separes.sql) pour servir aussi à
-- « Avertir l'auteur… » avec la case « Masquer aussi le contenu ». Même comportement.
create or replace function public.hide_report_target(p_admin_id uuid, p_report public.reports)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_owner_id uuid := public.report_target_owner(p_report.target_type, p_report.target_id);
  v_provider public.provider_profiles;
begin
  -- Masquer selon le type : avis masqué (la note est recalculée par le trigger, règle n° 8),
  -- message remplacé, photo retirée, profil suspendu, compte suspendu.
  case p_report.target_type
    when 'review' then
      update public.reviews set status = 'hidden', updated_at = clock_timestamp()
      where id = p_report.target_id;
    when 'message' then
      update public.messages set
        body = 'Message masqué par la modération.', updated_at = clock_timestamp()
      where id = p_report.target_id;
    when 'media' then
      delete from public.media where id = p_report.target_id;
    when 'provider' then
      select * into v_provider from public.provider_profiles where id = p_report.target_id;
      if v_provider.id is not null
        and public.can_change_provider_status(v_provider.status, 'suspended') then
        update public.provider_profiles set status = 'suspended' where id = v_provider.id;
      end if;
    when 'user' then
      if v_owner_id is not null then
        perform public.apply_user_status(v_owner_id, 'suspended');
      end if;
  end case;
  perform public.log_moderation(
    p_admin_id, 'hide_content', p_report.target_type::text::public.moderation_target_type,
    p_report.target_id, p_report.details
  );
end;
$$;

-- ---------------------------------------------------------------- A3 : traiter un signalement
-- Nouvelle issue « warn_user » et paramètre p_hide_content : la signature change, on remplace.
drop function public.admin_resolve_report(uuid, text, text);

create function public.admin_resolve_report(
  p_report_id uuid,
  p_outcome text,
  p_note text default null,
  p_hide_content boolean default false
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
begin
  select * into v_report from public.reports where id = p_report_id for update;
  if v_report.id is null then
    raise exception 'Signalement introuvable.' using hint = '404:report_not_found';
  end if;
  if v_report.status <> 'open' then
    raise exception 'Ce signalement est déjà traité.' using hint = '409:already_resolved';
  end if;
  if p_outcome not in ('dismiss', 'hide_content', 'suspend_user', 'warn_user') then
    raise exception 'Décision invalide.' using hint = '400:invalid_input';
  end if;
  select * into v_owner from public.profiles
  where id = public.report_target_owner(v_report.target_type, v_report.target_id);
  if p_outcome = 'suspend_user' and v_owner.id is null then
    raise exception 'Aucun compte à suspendre pour ce signalement.' using hint = '422:no_owner';
  end if;
  if p_outcome = 'warn_user' and v_owner.id is null then
    raise exception 'Aucun compte à avertir pour ce signalement.' using hint = '422:no_owner';
  end if;
  if p_outcome = 'suspend_user' and coalesce(v_owner.is_admin, false) then
    raise exception 'On ne suspend pas un compte admin.' using hint = '422:cannot_suspend_admin';
  end if;
  if p_outcome = 'warn_user' and coalesce(v_owner.is_admin, false) then
    raise exception 'On n’avertit pas un compte admin.' using hint = '422:cannot_warn_admin';
  end if;
  if p_outcome = 'warn_user' and char_length(coalesce(trim(p_note), '')) < 10 then
    raise exception 'Écris un message d’au moins 10 caractères.' using hint = '400:invalid_input';
  end if;

  if p_outcome = 'dismiss' then
    perform public.log_moderation(v_admin_id, 'dismiss_report', 'report', v_report.id, p_note);
  elsif p_outcome = 'hide_content' then
    perform public.hide_report_target(v_admin_id, v_report);
  elsif p_outcome = 'warn_user' then
    if coalesce(p_hide_content, false) then
      perform public.hide_report_target(v_admin_id, v_report);
    end if;
    insert into public.user_warnings (user_id, admin_id, report_id, message, created_at)
    values (v_owner.id, v_admin_id, v_report.id, trim(p_note), clock_timestamp());
    perform public.log_moderation(
      v_admin_id, 'warn_user'::text::public.moderation_action_type, 'user', v_owner.id, trim(p_note)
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
revoke execute on function public.hide_report_target(uuid, public.reports)
from public, anon, authenticated;
revoke execute on function
  public.admin_resolve_report(uuid, text, text, boolean),
  public.acknowledge_warning(uuid)
from public, anon;
grant execute on function
  public.admin_resolve_report(uuid, text, text, boolean),
  public.acknowledge_warning(uuid)
to authenticated;
