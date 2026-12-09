-- Tests SQL (pgTAP) de l'espace prestataire (S4) : chacun ne modifie que SON profil.
-- Saveurs de Dakar (prestataire de démo) : profil 4b1c53a7-…, compte 4c57866f-…
-- Un autre prestataire publié : ab015584-… ; Aïssatou (cliente) : ae57538d-…
-- Khadija (compte prestataire sans profil) : 1faf7fe0-…
begin;
select plan(18);

-- ------------------------------------------------ Non connecté
set local role anon;
select throws_ok(
  'select public.start_provider_onboarding()', '42501', null,
  'Non connecté : impossible de créer un profil prestataire'
);

-- ------------------------------------------------ Connecté en Saveurs de Dakar
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "4c57866f-9825-4603-b41e-a352c0a571e9", "role": "authenticated"}', true);

select lives_ok(
  $$ update public.provider_profiles set bio = 'Nouvelle bio', display_name = 'Saveurs de Dakar & co'
     where id = '4b1c53a7-bc62-4957-8c03-3bbac013d761' $$,
  'Le prestataire modifie sa bio et son nom'
);
select is(
  (select slug from public.provider_profiles where id = '4b1c53a7-bc62-4957-8c03-3bbac013d761'),
  'saveurs-de-dakar',
  'Un profil déjà publié garde son adresse quand le nom change'
);
select throws_ok(
  $$ update public.provider_profiles set status = 'published' where id = '4b1c53a7-bc62-4957-8c03-3bbac013d761' $$,
  '42501', null,
  'Interdit : changer son statut soi-même'
);
select throws_ok(
  $$ update public.provider_profiles set is_pro_verified = true, price_from = 1 where id = '4b1c53a7-bc62-4957-8c03-3bbac013d761' $$,
  '42501', null,
  'Interdit : se donner le badge ou changer le prix « à partir de »'
);

update public.provider_profiles set bio = 'piraté' where id = 'ab015584-2535-4d9c-93b1-d5890957ab26';
select is(
  (select count(*) from public.public_providers where bio = 'piraté'), 0::bigint,
  'Le profil d''un autre prestataire reste intact'
);

select lives_ok(
  $$ insert into public.offerings (provider_id, category_id, title, pricing_type, price, is_active)
     select '4b1c53a7-bc62-4957-8c03-3bbac013d761', id, 'Petit-déjeuner', 'fixed', 100, true
     from public.categories where parent_id is not null limit 1 $$,
  'Le prestataire ajoute une formule'
);
select is(
  (select price_from from public.provider_profiles where id = '4b1c53a7-bc62-4957-8c03-3bbac013d761'),
  100,
  'Le prix « à partir de » suit la nouvelle formule'
);
select throws_ok(
  $$ insert into public.offerings (provider_id, category_id, title, pricing_type, price, is_active)
     select 'ab015584-2535-4d9c-93b1-d5890957ab26', id, 'Pirate', 'fixed', 1, true
     from public.categories limit 1 $$,
  '42501', null,
  'Interdit : ajouter une formule chez un autre'
);
select throws_ok(
  $$ insert into public.media (provider_id, type, url)
     values ('ab015584-2535-4d9c-93b1-d5890957ab26', 'image', 'https://example.com/x.jpg') $$,
  '42501', null,
  'Interdit : ajouter une photo chez un autre'
);
select throws_ok(
  $$ insert into storage.objects (bucket_id, name)
     values ('provider-media', 'ab015584-2535-4d9c-93b1-d5890957ab26/x.png') $$,
  '42501', null,
  'Interdit : déposer un fichier dans le dossier d''un autre'
);

select is(
  (select count(*) from public.unavailabilities where provider_id <> '4b1c53a7-bc62-4957-8c03-3bbac013d761'),
  0::bigint,
  'Le prestataire ne voit que ses propres dates bloquées'
);
select throws_ok(
  $$ insert into public.unavailabilities (provider_id, date, reason)
     values ('4b1c53a7-bc62-4957-8c03-3bbac013d761', current_date + 400, 'booking') $$,
  '42501', null,
  'Interdit : fabriquer une date « réservée »'
);
create temporary table booked_before as
  select count(*) as n from public.unavailabilities where reason = 'booking';
delete from public.unavailabilities where reason = 'booking';
select is(
  (select count(*) from public.unavailabilities where reason = 'booking'),
  (select n from booked_before),
  'Les dates des réservations ne se suppriment pas à la main'
);

-- ------------------------------------------------ Connectée en Aïssatou (cliente)
select set_config('request.jwt.claims', '{"sub": "ae57538d-15ec-4915-ae3e-dc28f5f33d53", "role": "authenticated"}', true);
select throws_ok(
  'select public.start_provider_onboarding()', 'P0001',
  'Réservé aux comptes prestataire : crée un compte prestataire pour proposer tes services.',
  'V2-1a : un compte client ne crée pas de profil prestataire'
);
-- Même la base elle-même (droits complets) ne range pas un profil prestataire sur un compte client.
reset role;
select throws_ok(
  $$ insert into public.provider_profiles (user_id, display_name, slug)
     values ('ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'Pirate', 'pirate') $$,
  'P0001',
  'Réservé aux comptes prestataire : crée un compte prestataire pour proposer tes services.',
  'V2-1a : un profil prestataire exige un compte prestataire (trigger de la base)'
);
set local role authenticated;

-- ------------------------------------------------ Connectée en Khadija (prestataire, sans profil)
select set_config('request.jwt.claims', '{"sub": "1faf7fe0-e4c3-4ad4-969d-941563c80442", "role": "authenticated"}', true);
select results_eq(
  $$ select status::text, onboarding_step from public.start_provider_onboarding() $$,
  $$ values ('draft', 1) $$,
  'Créer son profil : un brouillon à l''étape 1'
);
select throws_ok(
  'select public.submit_my_provider_profile()', 'P0001',
  'Choisis au moins une catégorie · Ajoute encore 3 photos (3 minimum) · Ajoute au moins une formule active · Indique ta ville',
  'Envoi en validation refusé : la liste de ce qui manque (règle n° 2)'
);

select * from finish();
rollback;
