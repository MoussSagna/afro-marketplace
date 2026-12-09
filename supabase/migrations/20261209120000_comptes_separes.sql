-- Lot V2-1a, PR A (09/12/2026) : un compte est CLIENT ou PRESTATAIRE, jamais les deux.
-- Remplace la décision du MVP « un compte, deux rôles » (colonne `roles`). Voir
-- agents/v2-organisation-evenements.md, § 8, et les questions n° 55 à 57 de agents/questions-ouvertes.md.
--
-- 1. `profiles.account_type` (client ou prestataire) et `profiles.is_admin` (le back-office, à part)
--    remplacent `profiles.roles`. Les comptes existants : ceux qui ont un profil prestataire deviennent
--    prestataires, les autres clients. Les admins gardent leur accès (is_admin).
-- 2. Le type se choisit à l'inscription (métadonnée `account_type`), y compris avec Google : Google
--    n'envoie pas nos métadonnées, l'app appelle donc `choose_my_account_type` juste après le retour.
--    Ensuite, le type ne change plus (la colonne n'est pas modifiable par l'utilisateur).
-- 3. La séparation est appliquée PAR LA BASE (triggers), pas seulement en cachant des boutons :
--    - un compte prestataire ne crée ni demande de devis, ni événement (ni ne le modifie, ni n'y ajoute
--      de prestataire), ni favori (403 client_account_only) ;
--    - un compte client ne crée pas de profil prestataire (403 provider_account_only).
--    Les triggers couvrent à la fois les écritures directes (RLS) et les fonctions (create_quote_request,
--    request_event_quote…).
-- 4. Les fonctions qui lisaient `roles` (admin, suppression de compte, onboarding) sont réécrites,
--    puis la colonne `roles` et le type `user_role` disparaissent.
--
-- Codes d'erreur (hint « <statut>:<code> », lus par api/supabase/errors.ts) : les mêmes que le faux serveur.

-- ---------------------------------------------------------------- 1. Le type de compte
create type public.account_type as enum ('client', 'provider');

alter table public.profiles
  add column account_type public.account_type not null default 'client',
  add column is_admin boolean not null default false,
  -- false tant qu'un compte créé par Google n'a pas encore dit s'il est client ou prestataire.
  add column account_type_chosen boolean not null default true;
alter table public.profiles alter column account_type_chosen set default false;

comment on column public.profiles.account_type is
  'Client OU prestataire, jamais les deux (V2-1a). Choisi à l''inscription, non modifiable dans l''app.';
comment on column public.profiles.is_admin is 'Accès au back-office (comptes admin, à part).';

-- Les comptes existants (seed de démo, bêta) : un profil prestataire → prestataire, sinon client.
alter table public.profiles disable trigger profiles_set_updated_at;
update public.profiles p set
  is_admin = 'admin' = any (p.roles),
  account_type = case
    when exists (select 1 from public.provider_profiles pp where pp.user_id = p.id)
      then 'provider'::public.account_type
    else 'client'::public.account_type
  end;
alter table public.profiles enable trigger profiles_set_updated_at;

-- Les comptes de démo affichés sur la page de connexion suivent le même modèle.
alter table public.demo_accounts
  add column account_type public.account_type not null default 'client',
  add column is_admin boolean not null default false;
update public.demo_accounts d set account_type = p.account_type, is_admin = p.is_admin
from public.profiles p where p.id = d.user_id;

-- ---------------------------------------------------------------- 2. Choisir son type à l'inscription
-- Inscription par email : le formulaire envoie `account_type` dans les métadonnées. Google ou Apple :
-- pas de métadonnées, le compte attend `choose_my_account_type` (account_type_chosen = false).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  v_provider public.auth_provider := case new.raw_app_meta_data ->> 'provider'
    when 'google' then 'google'::public.auth_provider
    when 'apple' then 'apple'::public.auth_provider
    else 'email'::public.auth_provider
  end;
  v_first_name text := coalesce(
    nullif(trim(v_meta ->> 'first_name'), ''),
    nullif(trim(v_meta ->> 'given_name'), ''),
    -- « Awa Diallo » → « Awa »
    nullif(split_part(trim(coalesce(v_meta ->> 'full_name', v_meta ->> 'name', '')), ' ', 1), ''),
    'Membre'
  );
  v_last_name text := nullif(trim(v_meta ->> 'family_name'), '');
  v_account_type public.account_type := case v_meta ->> 'account_type'
    when 'provider' then 'provider'::public.account_type
    else 'client'::public.account_type
  end;
begin
  insert into public.profiles (
    id, email, first_name, last_name, avatar_url, auth_provider, account_type, account_type_chosen
  )
  values (
    new.id,
    new.email,
    left(v_first_name, 50),
    coalesce(left(v_last_name, 50), '-'),
    -- La photo du compte Google (une adresse web) : seulement pour une connexion Google.
    case when v_provider = 'google' then nullif(v_meta ->> 'avatar_url', '') end,
    v_provider,
    v_account_type,
    v_provider = 'email' or (v_meta ? 'account_type')
  );
  return new;
end;
$$;

-- Juste après une connexion Google : le type choisi sur l'écran d'inscription. Sans effet si le
-- type est déjà fixé (compte existant) : on ne change pas de type en se reconnectant.
create or replace function public.choose_my_account_type(p_account_type public.account_type)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is null then
    raise exception 'Connecte-toi pour continuer.' using hint = '401:unauthenticated';
  end if;
  update public.profiles
  set account_type = coalesce(p_account_type, 'client'), account_type_chosen = true
  where id = (select auth.uid()) and not account_type_chosen;
end;
$$;

revoke execute on function public.choose_my_account_type(public.account_type) from public, anon;
grant execute on function public.choose_my_account_type(public.account_type) to authenticated;

-- ---------------------------------------------------------------- 3. La séparation, appliquée par la base
create or replace function public.account_type_of(p_user_id uuid)
returns public.account_type
language sql
stable
security definer
set search_path = ''
as $$
  select account_type from public.profiles where id = p_user_id;
$$;

-- Trigger : la colonne nommée en argument (client_id, user_id) doit désigner un compte CLIENT.
create or replace function public.require_client_account()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if public.account_type_of((to_jsonb(new) ->> tg_argv[0])::uuid) is distinct from 'client' then
    raise exception 'Réservé aux comptes client : un compte prestataire ne peut pas faire ça.'
      using hint = '403:client_account_only';
  end if;
  return new;
end;
$$;

-- Trigger : ajouter un prestataire à un événement, réservé à un organisateur CLIENT. Un événement
-- inconnu passe ici : le trigger check_event_provider répond « Événement introuvable. ».
create or replace function public.require_client_event_owner()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_owner uuid := (select client_id from public.events where id = new.event_id);
begin
  if v_owner is not null and public.account_type_of(v_owner) is distinct from 'client' then
    raise exception 'Réservé aux comptes client : un compte prestataire ne peut pas faire ça.'
      using hint = '403:client_account_only';
  end if;
  return new;
end;
$$;

-- Trigger : un profil prestataire n'appartient qu'à un compte PRESTATAIRE.
create or replace function public.require_provider_account()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if public.account_type_of(new.user_id) is distinct from 'provider' then
    raise exception 'Réservé aux comptes prestataire : crée un compte prestataire pour proposer tes services.'
      using hint = '403:provider_account_only';
  end if;
  return new;
end;
$$;

revoke execute on function
  public.account_type_of(uuid),
  public.require_client_account(),
  public.require_client_event_owner(),
  public.require_provider_account()
from public, anon, authenticated;

create trigger quote_requests_client_only
before insert on public.quote_requests
for each row execute function public.require_client_account('client_id');

create trigger events_client_only
before insert or update on public.events
for each row execute function public.require_client_account('client_id');

create trigger event_providers_client_only
before insert on public.event_providers
for each row execute function public.require_client_event_owner();

create trigger favorites_client_only
before insert on public.favorites
for each row execute function public.require_client_account('user_id');

create trigger provider_profiles_provider_only
before insert on public.provider_profiles
for each row execute function public.require_provider_account();

-- Onboarding (P6 → S1) : réservé aux comptes prestataire ; ne touche plus aux rôles.
create or replace function public.start_provider_onboarding()
returns public.provider_profiles
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user public.profiles;
  v_profile public.provider_profiles;
begin
  select * into v_user from public.profiles where id = (select auth.uid());
  if v_user.id is null then
    raise exception 'Connecte-toi pour continuer.' using hint = '401:unauthenticated';
  end if;
  if v_user.account_type <> 'provider' then
    raise exception 'Réservé aux comptes prestataire : crée un compte prestataire pour proposer tes services.'
      using hint = '403:provider_account_only';
  end if;

  select * into v_profile from public.provider_profiles where user_id = v_user.id;
  if v_profile.id is not null then
    return v_profile;
  end if;

  insert into public.provider_profiles (user_id, display_name, slug, onboarding_step)
  values (
    v_user.id,
    v_user.first_name || ' ' || v_user.last_name,
    public.unique_provider_slug(v_user.first_name || ' ' || v_user.last_name),
    1
  )
  returning * into v_profile;

  return v_profile;
end;
$$;

-- ---------------------------------------------------------------- 4. Qui est admin ? (sans `roles`)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and is_admin and status = 'active'
  );
$$;

-- Les trois fonctions suivantes sont recopiées de 20261203160000_admin.sql et
-- 20261203170000_compte_rgpd.sql ; seule la ligne qui lisait `roles` change (→ is_admin).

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
  if v_user.id = v_admin_id or v_user.is_admin then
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
  if p_outcome = 'suspend_user' and coalesce(v_owner.is_admin, false) then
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

-- Supprimer son compte (RGPD).
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user public.profiles;
  v_provider public.provider_profiles;
  v_anonymous_email text;
begin
  select * into v_user from public.profiles where id = (select auth.uid()) for update;
  if v_user.id is null or v_user.status = 'deleted' then
    raise exception 'Connecte-toi pour continuer.' using hint = '401:unauthenticated';
  end if;
  if v_user.is_admin then
    raise exception 'Un compte admin ne se supprime pas depuis l’application.'
      using hint = '422:admin_account';
  end if;
  select * into v_provider from public.provider_profiles where user_id = v_user.id;

  -- Refusé s'il reste une réservation à venir (d'un côté ou de l'autre).
  if exists (
    select 1 from public.bookings b
    where b.status = 'confirmed' and b.event_date >= current_date
      and (b.client_id = v_user.id or b.provider_id = v_provider.id)
  ) then
    raise exception 'Tu as encore des réservations à venir : annule-les avant de supprimer ton compte.'
      using hint = '409:upcoming_bookings';
  end if;

  v_anonymous_email := 'supprime-' || v_user.id || '@wenzee.invalid';

  -- Les demandes encore ouvertes sont annulées.
  update public.quote_requests set status = 'cancelled', updated_at = clock_timestamp()
  where status in ('pending', 'quoted')
    and (client_id = v_user.id or provider_id = v_provider.id);

  -- Le profil prestataire disparaît du site (statut forcé, hors cycle normal), photos comprises.
  if v_provider.id is not null then
    delete from public.media where provider_id = v_provider.id;
    update public.provider_profiles set status = 'suspended', bio = '', siret = null
    where id = v_provider.id;
  end if;

  -- Le compte : plus de nom, d'email, de téléphone ni de photo.
  update public.profiles set
    first_name = 'Utilisateur', last_name = 'supprimé', email = v_anonymous_email,
    phone = null, avatar_url = null, status = 'deleted'
  where id = v_user.id;

  -- La connexion : email anonymisé, identités et sessions effacées, compte bloqué pour de bon.
  update auth.users set
    email = v_anonymous_email, phone = null, raw_user_meta_data = '{}'::jsonb,
    -- Une date très lointaine (« infinity » n'est pas lisible par Supabase Auth).
    banned_until = now() + interval '100 years'
  where id = v_user.id;
  delete from auth.identities where user_id = v_user.id;
  delete from auth.sessions where user_id = v_user.id;
end;
$$;

-- ---------------------------------------------------------------- 5. Fin de `roles`
alter table public.profiles drop column roles;
alter table public.demo_accounts drop column roles;
drop type public.user_role;
