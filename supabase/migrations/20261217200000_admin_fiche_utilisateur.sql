-- A4 bis (17/12/2026) : la fiche d'un compte dans le back-office.
-- Les admins ne lisent pas les demandes, réservations et événements (règles d'accès inchangées) : cette
-- fonction ne leur en donne que des nombres et les 5 dernières lignes, sans message ni adresse.
-- Même calcul que buildAdminUserActivity (packages/common/src/utils/adminViews.ts) pour le faux serveur.
create or replace function public.admin_user_activity(p_user_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_provider_ids uuid[];
begin
  perform public.require_admin();
  select coalesce(array_agg(id), '{}') into v_provider_ids
  from public.provider_profiles where user_id = p_user_id;

  return jsonb_build_object(
    'quoteRequestCount', (
      select count(*) from public.quote_requests r
      where r.client_id = p_user_id or r.provider_id = any (v_provider_ids)
    ),
    'bookingCount', (
      select count(*) from public.bookings b
      where b.client_id = p_user_id or b.provider_id = any (v_provider_ids)
    ),
    'eventCount', (
      select count(*) from public.events e where e.client_id = p_user_id and e.deleted_at is null
    ),
    'quoteRequests', coalesce((
      select jsonb_agg(x.item order by x.created_at desc, x.id desc)
      from (
        select r.id, r.created_at,
          jsonb_strip_nulls(jsonb_build_object(
            'id', r.id,
            'counterpart', case
              when r.client_id = p_user_id then coalesce(pp.display_name, 'Profil supprimé')
              when c.id is null then 'Compte supprimé'
              when c.last_name = '-' then c.first_name
              else c.first_name || ' ' || c.last_name
            end,
            'eventType', r.event_type,
            'eventDate', to_char(r.event_date, 'YYYY-MM-DD'),
            'eventCity', r.event_city,
            'guestCount', r.guest_count,
            'status', r.status,
            'createdAt', r.created_at
          )) as item
        from public.quote_requests r
        left join public.provider_profiles pp on pp.id = r.provider_id
        left join public.profiles c on c.id = r.client_id
        where r.client_id = p_user_id or r.provider_id = any (v_provider_ids)
        order by r.created_at desc, r.id desc
        limit 5
      ) x
    ), '[]'::jsonb),
    'events', coalesce((
      select jsonb_agg(x.item order by x.date desc, x.id desc)
      from (
        select e.id, e.date,
          jsonb_build_object(
            'id', e.id,
            'name', e.name,
            'date', to_char(e.date, 'YYYY-MM-DD'),
            'city', e.city,
            'providerCount', (select count(*) from public.event_providers ep where ep.event_id = e.id)
          ) as item
        from public.events e
        where e.client_id = p_user_id and e.deleted_at is null
        order by e.date desc, e.id desc
        limit 5
      ) x
    ), '[]'::jsonb)
  );
end;
$$;

revoke all on function public.admin_user_activity(uuid) from public, anon;
grant execute on function public.admin_user_activity(uuid) to authenticated;
