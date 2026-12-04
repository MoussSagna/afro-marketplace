-- Tests SQL (pgTAP) des favoris liés au compte (S10b).
-- Ibrahim (sans réservation) : 14c72e08-… ; Aïssatou : ae57538d-… ;
-- Saveurs de Dakar (publié) : 4b1c53a7-… ; Saveurs du Bénin (brouillon) : 64590a98-…
begin;
select plan(9);

-- ------------------------------------------------ Non connecté
set local role anon;
select throws_ok('select * from public.favorites', '42501', null, 'Non connecté : pas de favoris');

-- ------------------------------------------------ Ibrahim ajoute ses favoris
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "14c72e08-5d82-471c-a037-b54d4b29bb4a", "role": "authenticated"}', true);
select lives_ok(
  $$ insert into public.favorites (provider_id) values ('4b1c53a7-bc62-4957-8c03-3bbac013d761') $$,
  'Ajouter un prestataire publié'
);
select is(
  (select user_id::text from public.favorites),
  '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'Le favori est rangé sur SON compte'
);
select throws_ok(
  $$ insert into public.favorites (provider_id) values ('64590a98-ba51-41f8-a1c6-36ddceaaf21a') $$,
  '42501', null, 'Un brouillon ne peut pas être mis en favori'
);
select throws_ok(
  $$ insert into public.favorites (user_id, provider_id)
     values ('ae57538d-15ec-4915-ae3e-dc28f5f33d53', '4b1c53a7-bc62-4957-8c03-3bbac013d761') $$,
  '42501', null, 'Impossible d’ajouter un favori sur le compte de quelqu’un d’autre'
);

-- ------------------------------------------------ Chacun ses favoris
select set_config('request.jwt.claims', '{"sub": "ae57538d-15ec-4915-ae3e-dc28f5f33d53", "role": "authenticated"}', true);
select is((select count(*) from public.favorites), 0::bigint, 'Aïssatou ne voit pas les favoris d’Ibrahim');
delete from public.favorites;
reset role;
select is(
  (select count(*) from public.favorites where user_id = '14c72e08-5d82-471c-a037-b54d4b29bb4a'),
  1::bigint, 'Ni ne peut les retirer'
);

-- ------------------------------------------------ Supprimer son compte efface ses favoris
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "14c72e08-5d82-471c-a037-b54d4b29bb4a", "role": "authenticated"}', true);
select lives_ok('select public.delete_my_account()', 'Ibrahim supprime son compte');
reset role;
select is(
  (select count(*) from public.favorites where user_id = '14c72e08-5d82-471c-a037-b54d4b29bb4a'),
  0::bigint, 'Ses favoris sont effacés'
);

select * from finish();
rollback;
