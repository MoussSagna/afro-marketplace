-- Inscription par email : le formulaire demande aussi le NOM (11/12/2026, choix de Mouss,
-- question n° 68). Il arrive dans les métadonnées sous `last_name`, comme `first_name`.
-- Google garde `family_name`. Sans nom : « - » comme avant (anciens clients).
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
  v_last_name text := coalesce(
    nullif(trim(v_meta ->> 'last_name'), ''),
    nullif(trim(v_meta ->> 'family_name'), '')
  );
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
