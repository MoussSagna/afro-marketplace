-- A2 bis (17/12/2026) : la page « Prestataires » du back-office.
-- La liste se lit avec les règles d'accès existantes (les admins lisent provider_profiles, profiles,
-- categories). Ici : les actions du menu ⋮, chacune inscrite au journal de modération.

alter type public.moderation_action_type add value if not exists 'unpublish_profile';
alter type public.moderation_action_type add value if not exists 'republish_profile';
alter type public.moderation_action_type add value if not exists 'verify_pro';
alter type public.moderation_action_type add value if not exists 'unverify_pro';

-- Dépublier (en ligne → suspendu, avec motif), remettre en ligne (seulement si le compte est actif),
-- donner ou retirer le badge « Pro vérifié » (le donner exige un SIRET).
create or replace function public.admin_update_provider(
  p_provider_id uuid,
  p_action text,
  p_reason text default null,
  p_is_pro_verified boolean default null
)
returns setof public.provider_profiles
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_admin_id uuid := public.require_admin();
  v_provider public.provider_profiles;
  v_owner_status public.user_status;
begin
  select * into v_provider from public.provider_profiles where id = p_provider_id for update;
  if v_provider.id is null then
    raise exception 'Prestataire introuvable.' using hint = '404:provider_not_found';
  end if;

  if p_action = 'unpublish' then
    if v_provider.status <> 'published' then
      raise exception 'Ce prestataire n’est pas en ligne.' using hint = '409:invalid_status';
    end if;
    if char_length(coalesce(trim(p_reason), '')) < 10 then
      raise exception 'Explique pourquoi (10 caractères minimum)' using hint = '422:invalid_input';
    end if;
    update public.provider_profiles set status = 'suspended', rejection_reason = trim(p_reason)
    where id = v_provider.id;
    perform public.log_moderation(
      v_admin_id, 'unpublish_profile'::text::public.moderation_action_type, 'provider',
      v_provider.id, trim(p_reason)
    );

  elsif p_action = 'republish' then
    if v_provider.status <> 'suspended' then
      raise exception 'Ce prestataire n’est pas dépublié.' using hint = '409:invalid_status';
    end if;
    select status into v_owner_status from public.profiles where id = v_provider.user_id;
    if v_owner_status is distinct from 'active' then
      raise exception 'Le compte de ce prestataire est suspendu : réactive-le d’abord.'
        using hint = '409:account_not_active';
    end if;
    update public.provider_profiles set status = 'published', rejection_reason = null
    where id = v_provider.id;
    perform public.log_moderation(
      v_admin_id, 'republish_profile'::text::public.moderation_action_type, 'provider',
      v_provider.id, null
    );

  elsif p_action = 'set_pro_verified' and p_is_pro_verified is not null then
    if p_is_pro_verified and v_provider.siret is null then
      raise exception 'Pas de SIRET : impossible de donner le badge.' using hint = '422:siret_required';
    end if;
    update public.provider_profiles set is_pro_verified = p_is_pro_verified
    where id = v_provider.id;
    perform public.log_moderation(
      v_admin_id,
      (case when p_is_pro_verified then 'verify_pro' else 'unverify_pro' end)::public.moderation_action_type,
      'provider', v_provider.id, null
    );

  else
    raise exception 'Action inconnue.' using hint = '422:invalid_input';
  end if;

  return query select * from public.provider_profiles where id = v_provider.id;
end;
$$;

revoke execute on function public.admin_update_provider(uuid, text, text, boolean) from public, anon;
grant execute on function public.admin_update_provider(uuid, text, text, boolean) to authenticated;
