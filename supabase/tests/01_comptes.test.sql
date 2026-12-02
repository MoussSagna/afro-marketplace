-- Tests SQL (pgTAP) des comptes (S2) : création du profil, règles d'accès.
-- Aïssatou (compte de démo, voir seed.sql) : ae57538d-15ec-4915-ae3e-dc28f5f33d53
begin;
select plan(11);

-- ------------------------------------------------ Création automatique du profil
insert into auth.users (instance_id, id, aud, role, email, raw_app_meta_data, raw_user_meta_data)
values (
  '00000000-0000-0000-0000-000000000000', '11111111-1111-4111-8111-111111111111',
  'authenticated', 'authenticated', 'test-pgtap@example.com',
  '{"provider": "email"}', '{"first_name": "Binta"}'
);

select results_eq(
  $$ select first_name, last_name, roles::text, status::text, auth_provider::text
     from public.profiles where id = '11111111-1111-4111-8111-111111111111' $$,
  $$ values ('Binta', '-', '{client}', 'active', 'email') $$,
  'Une inscription crée le profil : prénom, client, actif'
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
select is((select count(*) from public.demo_accounts), 3::bigint, 'Non connecté : les 3 comptes de démo sont visibles');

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
  $$ update public.profiles set roles = '{client,admin}' where id = 'ae57538d-15ec-4915-ae3e-dc28f5f33d53' $$,
  '42501', null,
  'Interdit : se donner un rôle (admin)'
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
  $$ insert into public.demo_accounts (user_id, email, label, description, roles)
     values ('ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'x@example.com', 'x', 'x', '{client}') $$,
  '42501', null,
  'Interdit : ajouter un compte de démo'
);

select * from finish();
rollback;
