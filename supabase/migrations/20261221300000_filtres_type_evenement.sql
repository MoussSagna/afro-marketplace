-- Filtres enrichis, PR 4 (21/12/2026) : le type d'événement.
--
-- 1. `provider_profiles.event_types` : les types d'événements que le prestataire accepte (mêmes codes que
--    `quote_requests.event_type` : wedding, birthday, baptism, corporate, funeral, other). Vide = non précisé.
--    Le prestataire le modifie lui-même (droit UPDATE sur la colonne) ; la vue publique le montre.
-- 2. Les trois fonctions de la recherche gagnent `p_event_types` : on garde le prestataire s'il accepte au
--    moins un des types demandés, OU s'il n'a rien précisé. Même calcul que `matchingProviders`
--    (packages/common/src/mocks/search.ts).

alter table public.provider_profiles
  add column event_types text[] not null default '{}'
  check (event_types <@ array['wedding', 'birthday', 'baptism', 'corporate', 'funeral', 'other']);

grant update (event_types) on public.provider_profiles to authenticated;

-- La vue publique gagne la colonne (ajoutée à la fin : `create or replace view` l'accepte).
create or replace view public.public_providers as
select
  id, user_id, display_name, slug, bio, cover_url, legal_type, is_pro_verified,
  category_ids, cultural_origin_ids, languages, city, postal_code, lat, lng,
  travel_radius_km, price_from, max_bookings_per_day, cancellation_policy, status,
  rating_average, rating_count, response_time_hours, created_at, updated_at, event_types
from public.provider_profiles
where status = 'published';

drop function public.search_providers(
  text, text[], text, text[], text[], text[], text, double precision, double precision, date,
  int, int, int, numeric, boolean, text, int, int
);
drop function public.search_price_histogram(
  text, text[], text, text[], text[], text[], text, double precision, double precision, date,
  int, numeric, boolean
);
drop function public.search_matching_providers(
  text, text[], text, text[], text[], text[], text, double precision, double precision, date,
  int, int, int, numeric, boolean
);

create function public.search_matching_providers(
  p_q text default null,
  p_ids text[] default null,
  p_category text default null,
  p_subcategories text[] default null,
  p_languages text[] default null,
  p_event_types text[] default null,
  p_origins text[] default null,
  p_city text default null,
  p_travel_lat double precision default null,
  p_travel_lng double precision default null,
  p_date date default null,
  p_budget_min int default null,
  p_budget_max int default null,
  p_guests int default null,
  p_min_rating numeric default null,
  p_verified_only boolean default false
)
returns setof public.provider_profiles
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_category_ids uuid[];
  v_subcategory_ids uuid[];
  v_origin_ids uuid[];
  v_query text := nullif(public.normalize_text(p_q), '');
  v_city text := nullif(public.normalize_text(p_city), '');
begin
  -- Une catégorie principale inclut ses sous-catégories ; une catégorie inconnue → aucun résultat.
  if p_category is not null then
    select array_agg(c.id) into v_category_ids
    from public.categories c
    where c.slug = p_category
       or c.parent_id = (select c2.id from public.categories c2 where c2.slug = p_category);
    if v_category_ids is null then
      return;
    end if;
  end if;

  -- Plusieurs sous-catégories : au moins une (toutes inconnues → aucun résultat, comme les origines).
  if coalesce(cardinality(p_subcategories), 0) > 0 then
    select coalesce(array_agg(c.id), '{}') into v_subcategory_ids
    from public.categories c where c.slug = any (p_subcategories);
  end if;

  if coalesce(cardinality(p_origins), 0) > 0 then
    select coalesce(array_agg(o.id), '{}') into v_origin_ids
    from public.cultural_origins o where o.slug = any (p_origins);
  end if;

  return query
  select p.*
  from public.provider_profiles p
  where p.status = 'published'
    and (p_ids is null or p.id::text = any (p_ids))
    and (v_category_ids is null or p.category_ids && v_category_ids)
    and (v_subcategory_ids is null or p.category_ids && v_subcategory_ids)
    -- Langues : le prestataire en parle au moins une.
    and (coalesce(cardinality(p_languages), 0) = 0 or p.languages && p_languages)
    -- Types d'événements : au moins un ; un profil qui n'a rien précisé reste.
    and (coalesce(cardinality(p_event_types), 0) = 0 or cardinality(p.event_types) = 0
         or p.event_types && p_event_types)
    and (v_origin_ids is null or p.cultural_origin_ids && v_origin_ids)
    and (v_query is null
         or strpos(public.normalize_text(p.display_name || ' ' || p.city || ' ' || p.bio), v_query) > 0)
    -- Ville et zone de déplacement : dans la ville cherchée, OU se déplace jusqu'au lieu.
    and (
      (v_city is null and p_travel_lat is null)
      or (v_city is not null and strpos(public.normalize_text(p.city), v_city) > 0)
      or (p_travel_lat is not null and p_travel_lng is not null and p.lat is not null and p.lng is not null
          and public.distance_km(p.lat, p.lng, p_travel_lat, p_travel_lng) <= p.travel_radius_km)
    )
    and (not coalesce(p_verified_only, false) or p.is_pro_verified)
    and (p_min_rating is null or p.rating_average >= p_min_rating)
    -- Budget : les prestataires « sur devis » (sans prix) restent.
    and (p_budget_min is null or p.price_from is null or p.price_from >= p_budget_min)
    and (p_budget_max is null or p.price_from is null or p.price_from <= p_budget_max)
    and (p_guests is null or exists (
      select 1 from public.offerings o
      where o.provider_id = p.id and o.is_active
        and (o.max_guests is null or o.max_guests >= p_guests)
    ))
    and (p_date is null or public.is_provider_available(p.id, p_date));
end;
$$;

-- Lignes complètes (SIRET, motif de refus…) : jamais appelée directement par l'API.
revoke execute on function public.search_matching_providers(
  text, text[], text, text[], text[], text[], text[], text, double precision, double precision, date, int, int, int, numeric, boolean
) from public, anon, authenticated;

create function public.search_providers(
  p_q text default null,
  p_ids text[] default null,
  p_category text default null,
  p_subcategories text[] default null,
  p_languages text[] default null,
  p_event_types text[] default null,
  p_origins text[] default null,
  p_city text default null,
  p_travel_lat double precision default null,
  p_travel_lng double precision default null,
  p_date date default null,
  p_budget_min int default null,
  p_budget_max int default null,
  p_guests int default null,
  p_min_rating numeric default null,
  p_verified_only boolean default false,
  p_sort text default 'relevance',
  p_page int default 1,
  p_page_size int default 12
)
returns table (
  id uuid, slug text, display_name text, cover_url text, bio text, city text,
  category_ids uuid[], cultural_origin_ids uuid[], price_from int,
  rating_average numeric, rating_count int, is_pro_verified boolean, total bigint
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_page int := greatest(coalesce(p_page, 1), 1);
  v_page_size int := least(greatest(coalesce(p_page_size, 12), 1), 50);
begin
  return query
  with ranked as (
    select m.*,
      -- « Pertinence » : note bayésienne (comme si chacun avait aussi 3 avis à 4/5).
      (m.rating_average * m.rating_count + 4 * 3) / (m.rating_count + 3) as relevance,
      count(*) over () as total_count
    from public.search_matching_providers(
      p_q, p_ids, p_category, p_subcategories, p_languages, p_event_types, p_origins, p_city, p_travel_lat, p_travel_lng, p_date,
      p_budget_min, p_budget_max, p_guests, p_min_rating, p_verified_only
    ) m
  )
  select r.id, r.slug, r.display_name, r.cover_url, r.bio, r.city, r.category_ids,
    r.cultural_origin_ids, r.price_from, r.rating_average, r.rating_count, r.is_pro_verified,
    r.total_count
  from ranked r
  order by
    case when p_sort = 'price_asc' then coalesce(r.price_from, 2147483647) end asc,
    case when p_sort = 'price_desc' then coalesce(r.price_from, -1) end desc,
    case when p_sort in ('price_asc', 'price_desc', 'rating') then r.rating_average end desc,
    case when p_sort in ('price_asc', 'price_desc', 'rating') then r.rating_count end desc,
    case when coalesce(p_sort, 'relevance') = 'relevance' then r.relevance end desc,
    r.display_name collate "und-x-icu" asc
  limit v_page_size offset (v_page - 1) * v_page_size;
end;
$$;

create function public.search_price_histogram(
  p_q text default null,
  p_ids text[] default null,
  p_category text default null,
  p_subcategories text[] default null,
  p_languages text[] default null,
  p_event_types text[] default null,
  p_origins text[] default null,
  p_city text default null,
  p_travel_lat double precision default null,
  p_travel_lng double precision default null,
  p_date date default null,
  p_guests int default null,
  p_min_rating numeric default null,
  p_verified_only boolean default false
)
returns int[]
language sql
stable
security definer
set search_path = ''
as $$
  -- Tranches de 250 € (25 000 centimes), de 0 à 19 ; tout ce qui dépasse 5 000 € va dans la 20e.
  select array_agg(coalesce(c.n, 0)::int order by b.bar)
  from generate_series(0, 19) as b(bar)
  left join (
    select least(m.price_from / 25000, 19) as bar, count(*) as n
    from public.search_matching_providers(
      p_q, p_ids, p_category, p_subcategories, p_languages, p_event_types, p_origins, p_city, p_travel_lat, p_travel_lng, p_date,
      null, null, p_guests, p_min_rating, p_verified_only
    ) m
    where m.price_from is not null
    group by 1
  ) c on c.bar = b.bar;
$$;

grant execute on function
  public.search_providers(
    text, text[], text, text[], text[], text[], text[], text, double precision, double precision, date, int, int, int, numeric, boolean, text, int, int
  ),
  public.search_price_histogram(
    text, text[], text, text[], text[], text[], text[], text, double precision, double precision, date, int, numeric, boolean
  )
to anon, authenticated;
