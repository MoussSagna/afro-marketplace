-- Comparer les devis (25/12/2026) : « Mes événements » donne aussi la date de validité du dernier devis. Le site en
-- déduit qu'un devis est expiré (règle effectiveQuoteStatus) : il ne compte alors plus dans les devis reçus.
-- Seule 'valid_until' est ajoutée, le reste de la vue est identique (20261228100000_budget_evenement.sql).
create or replace view public.my_events as
select
  e.id,
  e.date,
  e.deleted_at,
  to_jsonb(e) as event,
  coalesce((
    select jsonb_agg(jsonb_build_object(
      'link', to_jsonb(l),
      'request_status', r.status,
      'provider', jsonb_build_object(
        'id', p.id, 'slug', p.slug, 'display_name', p.display_name, 'cover_url', p.cover_url,
        'bio', p.bio, 'city', p.city, 'category_ids', p.category_ids,
        'cultural_origin_ids', p.cultural_origin_ids, 'price_from', p.price_from,
        'rating_average', p.rating_average, 'rating_count', p.rating_count,
        'is_pro_verified', p.is_pro_verified
      ),
      'latest_quote', (
        select jsonb_build_object(
          'total_amount', q.total_amount, 'status', q.status, 'valid_until', q.valid_until
        )
        from public.quotes q
        where q.quote_request_id = l.quote_request_id
          and not exists (
            select 1 from public.bookings b
            where b.quote_request_id = l.quote_request_id and b.status = 'cancelled'
          )
        order by q.version desc
        limit 1
      )
    ) order by l.created_at, l.id)
    from public.event_providers l
    join public.provider_profiles p on p.id = l.provider_id
    left join public.quote_requests r on r.id = l.quote_request_id
    where l.event_id = e.id
  ), '[]'::jsonb) as providers,
  (
    select coalesce(sum(x.amount), 0) from public.event_expenses x where x.event_id = e.id
  ) as manual_expenses
from public.events e
where e.client_id = (select auth.uid());
