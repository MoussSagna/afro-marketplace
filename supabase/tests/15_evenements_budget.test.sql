-- Tests SQL (pgTAP) du budget exact et des prestations souhaitées d'un événement
-- (migration 20261211100000_evenements_budget_prestations.sql).
-- Aïssatou (cliente) : ae57538d-… ; « Mariage de Aïssatou » : 4e8f5c2e-… (15 000 €) ;
-- Saveurs de Dakar (prestataire, a reçu une demande liée à ce mariage) : compte 4c57866f-… ;
-- Compagnie Akwaba (profil 2511a0e5-…) : a envoyé un devis pour ce mariage.
-- Groupes : Traiteur d8fe14ef-…, Photo 2f3148ff-… ; sous-catégorie « Coordinateurs jour J » f5fee220-….
begin;
select plan(17);

-- ------------------------------------------------ Aucune autre vue ne montre le montant exact
select is(
  (select array_agg(distinct table_name::text) from information_schema.columns
   where table_schema = 'public' and column_name = 'budget_amount'),
  array['events'],
  'Seule la table events a une colonne budget_amount (protégée par la RLS)'
);
-- event_checklist_facts() (checklist et rappel du lundi) regarde seulement si le montant est rempli (vrai ou faux) : prouvé dans
-- 29_checklist_evenement.test.sql et 30_rappel_lundi.test.sql ; le site ne peut pas l'appeler.
select is(
  (select count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public' and p.prosrc ilike '%budget_amount%'
     and p.proname not in ('check_event_budget_groups', 'event_checklist_facts')),
  0::bigint,
  'Aucune fonction ne lit le montant exact (demandes de devis : la fourchette seulement)'
);

-- ------------------------------------------------ Connectée en Aïssatou
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "ae57538d-15ec-4915-ae3e-dc28f5f33d53", "role": "authenticated"}', true);
select is(
  (select budget_amount from public.events where id = '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c'),
  1500000, 'Elle lit le budget exact de son mariage'
);
select is(
  (select (event ->> 'budget_amount')::int from public.my_events where id = '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c'),
  1500000, 'Il est aussi dans sa vue my_events'
);
select is(
  (select budget::text from public.events where id = '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c'),
  '10000_20000', 'La fourchette du seed est celle du montant'
);
select is(
  (select cardinality(desired_groups) from public.events where id = '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c'),
  7, 'Ses 7 prestations souhaitées'
);
select is(
  (select p -> 'latest_quote' ->> 'status'
   from public.my_events, jsonb_array_elements(providers) p
   where id = '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c'
     and p -> 'provider' ->> 'id' = '2511a0e5-594f-40b9-84db-e7a071b3854b'),
  'sent', 'my_events porte le dernier devis (Compagnie Akwaba : envoyé)'
);
select ok(
  (select (p -> 'latest_quote' ->> 'valid_until')::date >= current_date
   from public.my_events, jsonb_array_elements(providers) p
   where id = '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c'
     and p -> 'provider' ->> 'id' = '2511a0e5-594f-40b9-84db-e7a071b3854b'),
  'Et sa date de validité (le site en déduit qu’un devis est expiré)'
);

-- Le montant impose la fourchette, quelle que soit celle envoyée.
insert into public.events (type, name, date, city, postal_code, guest_count, budget, budget_amount, desired_groups)
values ('party', 'Fête test', current_date + 30, 'Paris', '75011', 40, 'under_1000', 450000,
        array['d8fe14ef-b220-409f-abea-bc22ede1c949']);
select is(
  (select budget::text from public.events where name = 'Fête test'),
  '3000_5000', 'Montant 4 500 € : la fourchette devient 3 000 – 5 000 €'
);
update public.events set budget_amount = null, budget = 'over_20000' where name = 'Fête test';
select is(
  (select budget::text from public.events where name = 'Fête test'),
  'over_20000', 'Sans montant, la fourchette choisie reste'
);
select throws_ok(
  $$ update public.events set budget_amount = 10000001 where name = 'Fête test' $$,
  '23514', null, 'Plus de 100 000 € : refusé'
);
select throws_ok(
  $$ update public.events set desired_groups = array['f5fee220-0d64-4678-83fe-e17ddbbdad22'] where name = 'Fête test' $$,
  'P0001', 'Choisis au moins une prestation', 'Une sous-catégorie n’est pas une famille'
);
select throws_ok(
  $$ update public.events set desired_groups = array['pas-une-categorie'] where name = 'Fête test' $$,
  'P0001', 'Choisis au moins une prestation', 'Un identifiant inconnu est refusé'
);
select throws_ok(
  $$ update public.events set desired_groups = array['d8fe14ef-b220-409f-abea-bc22ede1c949', 'd8fe14ef-b220-409f-abea-bc22ede1c949'] where name = 'Fête test' $$,
  'P0001', 'Chaque prestation ne peut être choisie qu’une fois', 'Pas de doublon'
);

-- ------------------------------------------------ Connecté en Saveurs de Dakar (prestataire)
select set_config('request.jwt.claims', '{"sub": "4c57866f-9825-4603-b41e-a352c0a571e9", "role": "authenticated"}', true);
select is(
  (select count(*) from public.events where budget_amount is not null),
  0::bigint, 'Le prestataire ne lit aucun montant exact (aucun événement du client)'
);
select is(
  (select count(*) from public.my_events), 0::bigint, 'Ni par la vue my_events'
);
select is(
  (select count(*) from public.quote_requests
   where client_id = 'ae57538d-15ec-4915-ae3e-dc28f5f33d53'
     and (budget_min = 1500000 or budget_max = 1500000)),
  0::bigint, 'Ses demandes reçues ne portent pas le montant exact'
);

select * from finish();
rollback;
