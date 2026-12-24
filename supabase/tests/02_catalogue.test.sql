-- Tests SQL (pgTAP) du catalogue (S3) : ce que le public voit, et ce qu'il ne voit pas.
-- Jeu de démo (seed.sql) : 37 prestataires dont 33 publiés ; « Saveurs du Bénin » est en brouillon.
begin;
select plan(27);

-- ------------------------------------------------ Non connecté (anon)
set local role anon;

select is((select count(*) from public.categories), 58::bigint, 'Les catégories sont publiques');
select is((select count(*) from public.public_providers), 33::bigint, 'Seuls les prestataires publiés sont visibles');
select is(
  (select count(*) from public.public_providers where slug = 'saveurs-du-benin'),
  0::bigint,
  'Un prestataire en brouillon n''apparaît pas'
);
select throws_ok(
  'select * from public.provider_profiles', '42501', null,
  'La table des prestataires (SIRET, motif de refus…) n''est pas lisible directement'
);
select is(
  (select count(*) from public.offerings), 56::bigint,
  'Formules : seulement les actives des prestataires publiés'
);
select is(
  (select count(*) from public.media), 198::bigint,
  'Photos : seulement celles des prestataires publiés'
);
select is(
  (select count(*) from public.unavailabilities), 0::bigint,
  'Les dates bloquées (et leur motif) restent privées'
);
select throws_ok(
  'select * from public.reviews', '42501', null,
  'Les avis bruts ne sont pas lisibles directement'
);
select is(
  (select count(*) from public.public_reviews where author_last_initial !~ '^.\.$' and author_first_name <> 'Compte supprimé'),
  0::bigint,
  'Avis publics : l''auteur n''est montré qu''avec son prénom et son initiale'
);
select is(
  (select total from public.search_providers(p_page_size => 1)),
  33::bigint,
  'La recherche ne compte que les prestataires publiés'
);
select throws_ok(
  'select * from public.search_matching_providers()', '42501', null,
  'Le filtre interne de la recherche (lignes complètes) n''est pas ouvert à l''API'
);
select is(
  (select sum(n) from unnest(public.search_price_histogram()) as n),
  (select count(*) from public.public_providers where price_from is not null)::bigint,
  'Histogramme : chaque prestataire publié avec un prix est dans une tranche'
);
select is(
  cardinality(public.search_price_histogram(p_category => 'inconnue')), 20,
  'Histogramme : toujours 20 tranches, même sans résultat'
);
select is(
  (select count(*) from public.search_providers(p_budget_min => 100000, p_page_size => 50)
    where price_from is not null and price_from < 100000),
  0::bigint,
  'Budget minimum : aucun prix « à partir de » en dessous'
);
select is(
  (select count(*) from public.search_providers(
      p_category => 'traiteur-boissons', p_subcategories => array['traiteurs', 'patisserie'], p_page_size => 50
    ) s
    where not s.category_ids && array[
      'af969b47-e88c-43bb-bc5c-d21aca4502e1', '51ef9e60-28f3-4c30-8937-01fdd5d0f362'
    ]::uuid[]),
  0::bigint,
  'Sous-catégories : chaque résultat a au moins une des sous-catégories choisies'
);
select ok(
  (select total from public.search_providers(
    p_subcategories => array['traiteurs', 'patisserie'], p_page_size => 1))
  > (select total from public.search_providers(p_subcategories => array['traiteurs'], p_page_size => 1)),
  'Sous-catégories : en ajouter une élargit les résultats (« ou »)'
);
select is(
  (select count(*) from public.search_providers(p_subcategories => array['inconnue'], p_page_size => 50)),
  0::bigint,
  'Sous-catégories : toutes inconnues → aucun résultat'
);
select is(
  (select count(*) from public.search_providers(p_languages => array['wolof', 'lingala'], p_page_size => 50) s
    join public.public_providers p on p.id = s.id
    where not p.languages && array['wolof', 'lingala']),
  0::bigint,
  'Langues : chaque résultat parle au moins une des langues choisies'
);
select ok(
  (select total from public.search_providers(
    p_city => 'Paris', p_travel_lat => 48.8534, p_travel_lng => 2.3488, p_page_size => 1))
  > (select total from public.search_providers(p_city => 'Paris', p_page_size => 1)),
  'Zone de déplacement : les prestataires d''ailleurs qui se déplacent à Paris s''ajoutent'
);
select is(
  (select count(*) from public.search_providers(
      p_travel_lat => 48.8534, p_travel_lng => 2.3488, p_page_size => 50) s
    join public.public_providers p on p.id = s.id
    where p.lat is null
       or public.distance_km(p.lat, p.lng, 48.8534, 2.3488) > p.travel_radius_km),
  0::bigint,
  'Zone de déplacement : chaque résultat couvre le lieu avec son rayon'
);
select ok(
  public.distance_km(48.8566, 2.3522, 45.764, 4.8357) between 390 and 395,
  'Distance Paris – Lyon à vol d''oiseau : environ 392 km'
);
select is(
  (select count(*) from public.search_providers(p_event_types => array['funeral'], p_page_size => 50) s
    join public.public_providers p on p.id = s.id
    where cardinality(p.event_types) > 0 and not 'funeral' = any (p.event_types)),
  0::bigint,
  'Type d''événement : chaque résultat accepte ce type, ou n''a rien précisé'
);
select ok(
  (select total from public.search_providers(p_event_types => array['funeral'], p_page_size => 1))
  < (select total from public.search_providers(p_page_size => 1)),
  'Type d''événement : moins de résultats qu''aucun filtre'
);
select is(
  (select count(*) from public.provider_unavailable_dates(
    '64590a98-ba51-41f8-a1c6-36ddceaaf21a', current_date, current_date + 30)),
  0::bigint,
  'Aucune date révélée pour un prestataire non publié'
);
select throws_ok(
  $$ insert into public.categories (slug, name) values ('pirate', 'Pirate') $$,
  '42501', null,
  'Interdit : créer une catégorie'
);

-- ------------------------------------------------ Connecté en cliente (Aïssatou)
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "ae57538d-15ec-4915-ae3e-dc28f5f33d53", "role": "authenticated"}', true);

select is((select count(*) from public.provider_profiles), 0::bigint, 'Une cliente ne lit aucune fiche prestataire brute');
update public.offerings set price = 1;
select is(
  (select count(*) from public.offerings where price = 1), 0::bigint,
  'Les formules des prestataires restent intactes (une cliente n''en modifie aucune)'
);

select * from finish();
rollback;
