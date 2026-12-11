-- Refonte « Créer un événement » (PR 1, modèle et base) : deux nouvelles réponses du parcours.
--
-- - budget_amount : le budget EXACT, en centimes (0 à 100 000 €), facultatif (null = « Je ne sais
--   pas encore »). PRIVÉ : seul le client le lit (RLS inchangée : events et my_events ne montrent que
--   ses lignes). Les prestataires ne voient que la fourchette `budget`, déduite du montant ici même
--   (trigger) et dans le code (`budgetRangeFromAmount`). Décision n° 58 de questions-ouvertes.md.
-- - desired_groups : les familles de prestataires souhaitées (identifiants des catégories SANS parent,
--   les mêmes que `providerGroupId`), sans doublon.
--
-- Les anciennes migrations ne bougent pas.

-- ---------------------------------------------------------------- Colonnes
alter table public.events
  add column budget_amount int check (budget_amount between 0 and 10000000),
  add column desired_groups text[] not null default '{}';

grant insert (budget_amount, desired_groups) on public.events to authenticated;
grant update (budget_amount, desired_groups) on public.events to authenticated;

-- ---------------------------------------------------------------- Fourchette déduite
-- Mêmes bornes que budgetRangeFromAmount (borne basse comprise).
create or replace function public.event_budget_from_amount(p_amount int)
returns public.event_budget
language sql
immutable
set search_path = ''
as $$
  select case
    when p_amount is null then 'undecided'
    when p_amount < 100000 then 'under_1000'
    when p_amount < 300000 then '1000_3000'
    when p_amount < 500000 then '3000_5000'
    when p_amount < 1000000 then '5000_10000'
    when p_amount < 2000000 then '10000_20000'
    else 'over_20000'
  end::public.event_budget;
$$;

-- Avec un montant, la fourchette est TOUJOURS celle du montant (on ne peut pas montrer aux
-- prestataires une fourchette qui ne correspond pas). Les groupes doivent être des familles du
-- catalogue, sans doublon.
create or replace function public.check_event_budget_groups()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.budget_amount is not null then
    new.budget := public.event_budget_from_amount(new.budget_amount);
  end if;
  if cardinality(new.desired_groups) <> (select count(distinct g) from unnest(new.desired_groups) g) then
    raise exception 'Chaque prestation ne peut être choisie qu’une fois'
      using hint = '400:invalid_input';
  end if;
  if exists (
    select 1 from unnest(new.desired_groups) g
    where not exists (
      select 1 from public.categories c where c.id::text = g and c.parent_id is null
    )
  ) then
    raise exception 'Choisis au moins une prestation' using hint = '400:invalid_input';
  end if;
  return new;
end;
$$;

create trigger events_check_budget_groups
before insert or update of budget, budget_amount, desired_groups on public.events
for each row execute function public.check_event_budget_groups();

-- ---------------------------------------------------------------- Événements existants
-- Pas de montant (null). Groupes : ceux de leurs prestataires actuels (la famille de la première
-- catégorie), sinon la suggestion du type (même liste que `suggestedGroups`, par slug).
-- Le contrôle « compte client » (events_client_only) ne concerne pas ce rattrapage : un ancien
-- événement d'un compte devenu prestataire ne doit pas bloquer la migration.
alter table public.events disable trigger events_client_only;
update public.events e
set desired_groups = coalesce(
  (
    select array_agg(distinct coalesce(c.parent_id, c.id)::text)
    from public.event_providers l
    join public.provider_profiles p on p.id = l.provider_id
    join public.categories c on c.id = p.category_ids[1]
    where l.event_id = e.id
  ),
  (
    select coalesce(array_agg(c.id::text order by c.position), '{}')
    from public.categories c
    where c.parent_id is null and c.slug = any (case e.type
      when 'wedding' then array['organisation-lieux', 'traiteur-boissons', 'musique-animation',
        'deco-location', 'photo-video', 'mode-tenues', 'beaute-soins']
      when 'party' then array['organisation-lieux', 'traiteur-boissons', 'musique-animation',
        'deco-location']
      when 'baptism' then array['organisation-lieux', 'traiteur-boissons', 'deco-location',
        'photo-video']
      when 'birthday' then array['traiteur-boissons', 'musique-animation', 'deco-location']
      when 'conference' then array['organisation-lieux', 'traiteur-boissons',
        'services-evenementiels', 'photo-video']
      else array['organisation-lieux', 'traiteur-boissons']
    end)
  )
)
where cardinality(e.desired_groups) = 0;
alter table public.events enable trigger events_client_only;

-- ---------------------------------------------------------------- Lecture
-- my_events : chaque prestataire porte maintenant le dernier devis de la demande liée (montant et
-- statut), pour le budget de « Mon événement » (engagé = devis acceptés). L'événement (to_jsonb)
-- contient les deux nouvelles colonnes. La vue reste filtrée sur le client connecté.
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
        select jsonb_build_object('total_amount', q.total_amount, 'status', q.status)
        from public.quotes q
        where q.quote_request_id = l.quote_request_id
        order by q.version desc
        limit 1
      )
    ) order by l.created_at, l.id)
    from public.event_providers l
    join public.provider_profiles p on p.id = l.provider_id
    left join public.quote_requests r on r.id = l.quote_request_id
    where l.event_id = e.id
  ), '[]'::jsonb) as providers
from public.events e
where e.client_id = (select auth.uid());

revoke all on public.my_events from anon;
grant select on public.my_events to authenticated;
