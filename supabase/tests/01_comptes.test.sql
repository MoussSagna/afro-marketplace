-- Tests SQL (pgTAP) des comptes (S2) : création du profil, règles d'accès.
-- Aïssatou (compte de démo, voir seed.sql) : ae57538d-15ec-4915-ae3e-dc28f5f33d53
begin;
select plan(18);

-- ------------------------------------------------ Création automatique du profil
insert into auth.users (instance_id, id, aud, role, email, raw_app_meta_data, raw_user_meta_data)
values (
  '00000000-0000-0000-0000-000000000000', '11111111-1111-4111-8111-111111111111',
  'authenticated', 'authenticated', 'test-pgtap@example.com',
  '{"provider": "email"}', '{"first_name": "Binta"}'
);

select results_eq(
  $$ select first_name, last_name, account_type::text, is_admin, status::text, auth_provider::text
     from public.profiles where id = '11111111-1111-4111-8111-111111111111' $$,
  $$ values ('Binta', '-', 'client', false, 'active', 'email') $$,
  'Une inscription crée le profil : prénom, client (par défaut), pas admin, actif'
);

-- V2-1a : le type de compte choisi à l'inscription (« Je suis prestataire »).
insert into auth.users (instance_id, id, aud, role, email, raw_app_meta_data, raw_user_meta_data)
values (
  '00000000-0000-0000-0000-000000000000', '22222222-2222-4222-8222-222222222222',
  'authenticated', 'authenticated', 'test-pgtap-pro@example.com',
  '{"provider": "email"}', '{"first_name": "Khady", "account_type": "provider"}'
);
select is(
  (select account_type::text from public.profiles where id = '22222222-2222-4222-8222-222222222222'),
  'provider',
  'Inscription « Je suis prestataire » : un compte prestataire'
);

-- V2-1a : un compte Google n'envoie pas le type ; il le donne juste après, une seule fois.
insert into auth.users (instance_id, id, aud, role, email, raw_app_meta_data, raw_user_meta_data)
values (
  '00000000-0000-0000-0000-000000000000', '33333333-3333-4333-8333-333333333333',
  'authenticated', 'authenticated', 'test-pgtap-google@example.com',
  '{"provider": "google"}', '{"full_name": "Awa Diallo"}'
);
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "33333333-3333-4333-8333-333333333333", "role": "authenticated"}', true);
select lives_ok($$ select public.choose_my_account_type('provider') $$, 'Google : le type est donné après le retour');
select lives_ok($$ select public.choose_my_account_type('client') $$, 'Un second appel ne renvoie pas d''erreur');
reset role;
select results_eq(
  $$ select account_type::text, account_type_chosen from public.profiles
     where id = '33333333-3333-4333-8333-333333333333' $$,
  $$ values ('provider', true) $$,
  'Google : le premier choix compte, il ne change plus ensuite'
);


update auth.users set email = 'binta@example.com' where id = '11111111-1111-4111-8111-111111111111';
select is(
  (select email from public.profiles where id = '11111111-1111-4111-8111-111111111111'),
  'binta@example.com',
  'Le profil suit un changement d''email'
);

-- ------------------------------------------------ Non connecté (anon)
set local role anon;
select is((select count(*) from public.profiles), 0::bigint, 'Non connecté : aucun profil visible');
select is((select count(*) from public.demo_accounts), 4::bigint, 'Non connecté : les 4 comptes de démo sont visibles');

-- ------------------------------------------------ Connecté en Aïssatou
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "ae57538d-15ec-4915-ae3e-dc28f5f33d53", "role": "authenticated"}', true);

select results_eq(
  'select id::text from public.profiles',
  $$ values ('ae57538d-15ec-4915-ae3e-dc28f5f33d53') $$,
  'Connecté : on ne voit que son propre profil'
);

select lives_ok(
  $$ update public.profiles set first_name = 'Aïssa', city = 'Montreuil' where id = 'ae57538d-15ec-4915-ae3e-dc28f5f33d53' $$,
  'On peut modifier son prénom et sa ville'
);
select is(
  (select first_name from public.profiles where id = 'ae57538d-15ec-4915-ae3e-dc28f5f33d53'),
  'Aïssa',
  'La modification est enregistrée'
);

select throws_ok(
  $$ update public.profiles set is_admin = true where id = 'ae57538d-15ec-4915-ae3e-dc28f5f33d53' $$,
  '42501', null,
  'Interdit : se donner l''accès admin'
);
select throws_ok(
  $$ update public.profiles set account_type = 'provider' where id = 'ae57538d-15ec-4915-ae3e-dc28f5f33d53' $$,
  '42501', null,
  'Interdit : changer son type de compte (V2-1a)'
);
select lives_ok($$ select public.choose_my_account_type('provider') $$, 'choose_my_account_type ne renvoie pas d''erreur');
select is(
  (select account_type::text from public.profiles where id = 'ae57538d-15ec-4915-ae3e-dc28f5f33d53'),
  'client',
  'choose_my_account_type ne change pas le type d''un compte déjà choisi'
);
select throws_ok(
  $$ update public.profiles set status = 'active', email = 'pirate@example.com' where id = 'ae57538d-15ec-4915-ae3e-dc28f5f33d53' $$,
  '42501', null,
  'Interdit : changer son statut ou son email dans le profil'
);

update public.profiles set first_name = 'Pirate' where id = '11111111-1111-4111-8111-111111111111';
reset role;
select is(
  (select first_name from public.profiles where id = '11111111-1111-4111-8111-111111111111'),
  'Binta',
  'Modifier le profil de quelqu''un d''autre ne change rien'
);

set local role authenticated;
select throws_ok(
  $$ insert into public.demo_accounts (user_id, email, label, description, account_type)
     values ('ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'x@example.com', 'x', 'x', 'client') $$,
  '42501', null,
  'Interdit : ajouter un compte de démo'
);

select * from finish();
rollback;
