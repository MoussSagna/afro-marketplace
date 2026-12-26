-- « Publier un besoin » sur le téléphone (26/12/2026) : l'app a maintenant ces écrans.
--
-- new_need, new_proposal et need_filled partent aussi en notification push, comme les autres types : interrupteur
-- « Demandes et devis » allumé et téléphone enregistré. Les textes sont dans `_shared/push/messages.ts`.

-- Comme avant (20261227100000_besoin_pourvu.sql), sans l'exception qui coupait le téléphone pour ces trois types.
create or replace function public.queue_notification(
  p_user_id uuid,
  p_type public.notification_type,
  p_payload jsonb
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_profile public.profiles;
  v_prefs jsonb;
  v_wants_email boolean;
  v_wants_push boolean;
begin
  if (select auth.uid()) is null or p_user_id is null then
    return;
  end if;
  select * into v_profile from public.profiles where id = p_user_id;
  if v_profile.id is null then
    return;
  end if;
  v_prefs := v_profile.notification_prefs -> public.notification_prefs_group(p_type);
  v_wants_email := v_profile.status = 'active' and coalesce((v_prefs ->> 'email')::boolean, true);
  v_wants_push := v_profile.status = 'active'
    and coalesce((v_prefs ->> 'push')::boolean, false)
    and exists (select 1 from public.push_devices where user_id = p_user_id);

  if p_type = 'new_message' then
    v_wants_email := false;
    -- Rien à envoyer : pas de ligne (les messages non lus se comptent déjà dans la conversation).
    -- Déjà une notification en attente pour cette conversation : une seule suffit.
    if not v_wants_push or exists (
      select 1 from public.notifications
      where user_id = p_user_id and type = 'new_message' and push_status = 'pending'
        and payload ->> 'conversationId' = p_payload ->> 'conversationId'
    ) then
      return;
    end if;
  end if;

  insert into public.notifications (user_id, type, payload, email_status, push_status)
  values (
    p_user_id, p_type, coalesce(p_payload, '{}'::jsonb),
    case when v_wants_email then 'pending' else 'disabled' end::public.notification_email_status,
    case when v_wants_push then 'pending' else 'disabled' end::public.notification_push_status
  );
end;
$$;
