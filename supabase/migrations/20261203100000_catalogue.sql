-- S3 : le catalogue (lecture publique) : catégories, origines, prestataires, formules,
-- photos, dates bloquées et avis. Les écritures (espace prestataire, avis…) arrivent
-- avec S4 et S7 : pour l'instant, seules les lectures sont ouvertes.

-- ---------------------------------------------------------------- Types
create type public.provider_status as enum (
  'draft', 'pending_review', 'changes_requested', 'published', 'rejected', 'paused', 'suspended'
);
create type public.legal_type as enum ('individual', 'company', 'association');
create type public.cancellation_policy as enum ('flexible', 'moderate', 'strict');
create type public.pricing_type as enum ('from', 'fixed', 'per_person', 'on_quote');
create type public.media_type as enum ('image', 'video');
create type public.unavailability_reason as enum ('manual', 'booking');
create type public.review_status as enum ('published', 'hidden');

-- ---------------------------------------------------------------- Catégories et origines
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  -- Une sous-catégorie (« Danse ») pointe vers son groupe (« Musique & animation »).
  parent_id uuid references public.categories (id),
  icon text,
  -- « order » est un mot réservé en SQL : on l'appelle position.
  position int not null default 0
);

create table public.cultural_origins (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  region text
);

-- ---------------------------------------------------------------- Prestataires
create table public.provider_profiles (
  id uuid primary key default gen_random_uuid(),
  -- Un compte a au plus un profil prestataire (règle n° 1).
  user_id uuid not null unique references public.profiles (id) on delete cascade,
  display_name text not null,
  slug text not null unique,
  bio text not null default '',
  cover_url text,
  legal_type public.legal_type not null default 'individual',
  siret text check (siret is null or siret ~ '^\d{14}$'),
  is_pro_verified boolean not null default false,
  -- Listes d'identifiants, dans l'ordre choisi par le prestataire (comme nos types).
  category_ids uuid[] not null default '{}',
  cultural_origin_ids uuid[] not null default '{}',
  languages text[] not null default '{fr}',
  city text not null default '',
  postal_code text not null default '' check (postal_code = '' or postal_code ~ '^\d{5}$'),
  lat double precision,
  lng double precision,
  travel_radius_km int not null default 30 check (travel_radius_km between 0 and 1000),
  -- Prix « à partir de » (centimes), calculé depuis les formules actives (S4).
  price_from int check (price_from is null or price_from >= 0),
  max_bookings_per_day int not null default 1 check (max_bookings_per_day between 1 and 20),
  cancellation_policy public.cancellation_policy not null default 'moderate',
  status public.provider_status not null default 'draft',
  rejection_reason text,
  onboarding_step int not null default 0,
  -- Note moyenne et nombre d'avis publiés (recalculés par un trigger en S7, règle n° 8).
  rating_average numeric(3, 2) not null default 0,
  rating_count int not null default 0,
  response_time_hours numeric,
  featured_until timestamptz,
  stripe_account_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index provider_profiles_status_idx on public.provider_profiles (status);
create index provider_profiles_category_ids_idx on public.provider_profiles using gin (category_ids);
create index provider_profiles_origin_ids_idx on public.provider_profiles using gin (cultural_origin_ids);

create trigger provider_profiles_set_updated_at
before update on public.provider_profiles
for each row execute function public.set_updated_at();

create table public.offerings (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references public.provider_profiles (id) on delete cascade,
  category_id uuid not null references public.categories (id),
  title text not null,
  description text not null default '',
  pricing_type public.pricing_type not null,
  price int check (price is null or price >= 0),
  duration_minutes int check (duration_minutes is null or duration_minutes > 0),
  min_guests int check (min_guests is null or min_guests > 0),
  max_guests int check (max_guests is null or max_guests > 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index offerings_provider_idx on public.offerings (provider_id);
create trigger offerings_set_updated_at
before update on public.offerings
for each row execute function public.set_updated_at();

create table public.media (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references public.provider_profiles (id) on delete cascade,
  type public.media_type not null default 'image',
  url text not null,
  thumbnail_url text,
  caption text,
  position int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index media_provider_idx on public.media (provider_id, position);
create trigger media_set_updated_at
before update on public.media
for each row execute function public.set_updated_at();

-- Les jours bloqués : à la main (« manual ») ou par une réservation (« booking »).
create table public.unavailabilities (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references public.provider_profiles (id) on delete cascade,
  date date not null,
  reason public.unavailability_reason not null,
  -- La réservation qui bloque ce jour (clé étrangère ajoutée avec les réservations, S6).
  booking_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index unavailabilities_provider_date_idx on public.unavailabilities (provider_id, date);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  -- Clé étrangère vers bookings ajoutée en S6 (un seul avis par réservation : règle n° 6).
  booking_id uuid not null unique,
  author_id uuid not null references public.profiles (id),
  provider_id uuid not null references public.provider_profiles (id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  sub_ratings jsonb,
  comment text,
  photos text[],
  provider_reply text,
  provider_replied_at timestamptz,
  status public.review_status not null default 'published',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index reviews_provider_idx on public.reviews (provider_id, created_at desc);

-- ---------------------------------------------------------------- Règles d'accès
-- RLS partout. Les lectures publiques passent par les règles ci-dessous ou par des vues
-- qui ne montrent que les colonnes publiques. Aucune écriture pour l'instant (S4, S7).
alter table public.categories enable row level security;
alter table public.cultural_origins enable row level security;
alter table public.provider_profiles enable row level security;
alter table public.offerings enable row level security;
alter table public.media enable row level security;
alter table public.unavailabilities enable row level security;
alter table public.reviews enable row level security;

revoke insert, update, delete on
  public.categories, public.cultural_origins, public.provider_profiles, public.offerings,
  public.media, public.unavailabilities, public.reviews
from anon, authenticated;

create policy "Lire les catégories" on public.categories
for select to anon, authenticated using (true);

create policy "Lire les origines" on public.cultural_origins
for select to anon, authenticated using (true);

-- Un profil prestataire n'est lisible directement que par son propriétaire (S4 s'en servira).
-- Le public passe par la vue public_providers, sans les colonnes internes (SIRET, motif de refus…).
revoke select on public.provider_profiles from anon;
create policy "Lire son propre profil prestataire" on public.provider_profiles
for select to authenticated using (user_id = (select auth.uid()));

-- Vrai si ce prestataire est visible du public (règle isProviderPublic : publié).
create or replace function public.is_provider_public(p_provider_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.provider_profiles where id = p_provider_id and status = 'published'
  );
$$;

create policy "Lire les formules actives des prestataires publiés" on public.offerings
for select to anon, authenticated
using (is_active and public.is_provider_public(provider_id));

create policy "Lire les photos des prestataires publiés" on public.media
for select to anon, authenticated
using (public.is_provider_public(provider_id));

-- Les dates bloquées restent privées (on ne dit pas POURQUOI un jour est pris) :
-- le public passe par la fonction provider_unavailable_dates.

-- Avis : lus avec leur auteur par la vue public_reviews.
revoke select on public.reviews from anon, authenticated;

-- ---------------------------------------------------------------- Vues publiques
-- Ces vues s'exécutent avec les droits de leur créateur : elles choisissent elles-mêmes
-- ce qui est public (prestataires publiés, avis publiés, prénom + initiale de l'auteur).

create view public.public_providers as
select
  id, user_id, display_name, slug, bio, cover_url, legal_type, is_pro_verified,
  category_ids, cultural_origin_ids, languages, city, postal_code, lat, lng,
  travel_radius_km, price_from, max_bookings_per_day, cancellation_policy, status,
  rating_average, rating_count, response_time_hours, created_at, updated_at
from public.provider_profiles
where status = 'published';

create view public.public_reviews as
select
  r.id, r.booking_id, r.author_id, r.provider_id, r.rating, r.sub_ratings, r.comment, r.photos,
  r.provider_reply, r.provider_replied_at, r.status, r.created_at, r.updated_at,
  -- L'auteur : prénom et initiale seulement ; rien du tout si le compte est supprimé (RGPD).
  case when a.status = 'deleted' then 'Compte supprimé' else a.first_name end as author_first_name,
  case when a.status = 'deleted' then '' else left(a.last_name, 1) || '.' end as author_last_initial,
  case when a.status = 'deleted' then null else a.avatar_url end as author_avatar_url
from public.reviews r
join public.profiles a on a.id = r.author_id
join public.provider_profiles p on p.id = r.provider_id
where r.status = 'published' and p.status = 'published';

grant select on public.public_providers, public.public_reviews to anon, authenticated;

-- ---------------------------------------------------------------- Fonctions de lecture

-- Règle n° 3 : les jours où un prestataire publié est indisponible entre deux dates
-- (bloqués à la main, ou autant de réservations que son maximum par jour).
create or replace function public.provider_unavailable_dates(
  p_provider_id uuid, p_from date, p_to date
)
returns setof date
language sql
stable
security definer
set search_path = ''
as $$
  select u.date
  from public.unavailabilities u
  join public.provider_profiles p on p.id = u.provider_id
  where u.provider_id = p_provider_id
    and p.status = 'published'
    and u.date between p_from and p_to
  group by u.date, p.max_bookings_per_day
  having bool_or(u.reason = 'manual')
      or count(*) filter (where u.reason = 'booking') >= p.max_bookings_per_day
  order by u.date;
$$;

-- Vrai si le prestataire est libre ce jour-là (même règle, pour la recherche par date).
create or replace function public.is_provider_available(p_provider_id uuid, p_date date)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select not exists (
    select 1
    from public.unavailabilities u
    join public.provider_profiles p on p.id = u.provider_id
    where u.provider_id = p_provider_id and u.date = p_date
    group by p.max_bookings_per_day
    having bool_or(u.reason = 'manual')
        or count(*) filter (where u.reason = 'booking') >= p.max_bookings_per_day
  );
$$;

-- Minuscules et sans accents, comme normalizeText dans @afro/common.
create or replace function public.normalize_text(p_text text)
returns text
language sql
immutable
set search_path = ''
as $$
  select trim(lower(extensions.unaccent('extensions.unaccent', coalesce(p_text, ''))));
$$;

-- La recherche de prestataires (P2) : la même logique que searchProviders (mocks/search.ts).
-- Renvoie une page de prestataires publiés, avec le total dans chaque ligne.
create or replace function public.search_providers(
  p_q text default null,
  p_ids text[] default null,
  p_category text default null,
  p_origins text[] default null,
  p_city text default null,
  p_date date default null,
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
  v_category_ids uuid[];
  v_origin_ids uuid[];
  v_query text := nullif(public.normalize_text(p_q), '');
  v_city text := nullif(public.normalize_text(p_city), '');
  v_page int := greatest(coalesce(p_page, 1), 1);
  v_page_size int := least(greatest(coalesce(p_page_size, 12), 1), 50);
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

  if coalesce(cardinality(p_origins), 0) > 0 then
    select coalesce(array_agg(o.id), '{}') into v_origin_ids
    from public.cultural_origins o where o.slug = any (p_origins);
  end if;

  return query
  with matches as (
    select p.*
    from public.provider_profiles p
    where p.status = 'published'
      and (p_ids is null or p.id::text = any (p_ids))
      and (v_category_ids is null or p.category_ids && v_category_ids)
      and (v_origin_ids is null or p.cultural_origin_ids && v_origin_ids)
      and (v_query is null
           or strpos(public.normalize_text(p.display_name || ' ' || p.city || ' ' || p.bio), v_query) > 0)
      and (v_city is null or strpos(public.normalize_text(p.city), v_city) > 0)
      and (not coalesce(p_verified_only, false) or p.is_pro_verified)
      and (p_min_rating is null or p.rating_average >= p_min_rating)
      -- Budget : les prestataires « sur devis » (sans prix) restent.
      and (p_budget_max is null or p.price_from is null or p.price_from <= p_budget_max)
      and (p_guests is null or exists (
        select 1 from public.offerings o
        where o.provider_id = p.id and o.is_active
          and (o.max_guests is null or o.max_guests >= p_guests)
      ))
      and (p_date is null or public.is_provider_available(p.id, p_date))
  ),
  ranked as (
    select m.*,
      -- « Pertinence » : note bayésienne (comme si chacun avait aussi 3 avis à 4/5).
      (m.rating_average * m.rating_count + 4 * 3) / (m.rating_count + 3) as relevance,
      count(*) over () as total_count
    from matches m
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

grant execute on function
  public.provider_unavailable_dates(uuid, date, date),
  public.search_providers(text, text[], text, text[], text, date, int, int, numeric, boolean, text, int, int)
to anon, authenticated;
