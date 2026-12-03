-- Tests SQL (pgTAP) du compte : photo de profil et suppression RGPD (S10).
-- Aïssatou (réservations à venir) : ae57538d-… ; admin : 61e91c19-… ; Ibrahim (sans réservation) : 14c72e08-…
begin;
select plan(9);

-- ------------------------------------------------ Non connecté
set local role anon;
select throws_ok('select public.delete_my_account()', '42501', null, 'Non connecté : impossible de supprimer un compte');

-- ------------------------------------------------ Refus
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "ae57538d-15ec-4915-ae3e-dc28f5f33d53", "role": "authenticated"}', true);
select throws_ok(
  'select public.delete_my_account()',
  'P0001', 'Tu as encore des réservations à venir : annule-les avant de supprimer ton compte.',
  'Refusé avec une réservation à venir'
);
select throws_ok(
  $$ insert into storage.objects (bucket_id, name) values ('avatars', '14c72e08-5d82-471c-a037-b54d4b29bb4a/pirate.png') $$,
  '42501', null, 'Une photo de profil ne se dépose que dans SON dossier'
);
select set_config('request.jwt.claims', '{"sub": "61e91c19-97ac-428d-99fe-05a4395f324f", "role": "authenticated"}', true);
select throws_ok(
  'select public.delete_my_account()',
  'P0001', 'Un compte admin ne se supprime pas depuis l’application.', 'Refusé pour un admin'
);

-- ------------------------------------------------ Ibrahim supprime son compte
select set_config('request.jwt.claims', '{"sub": "14c72e08-5d82-471c-a037-b54d4b29bb4a", "role": "authenticated"}', true);
select lives_ok('select public.delete_my_account()', 'Ibrahim supprime son compte');
reset role;
select is(
  (select first_name || ' ' || last_name || ' ' || status from public.profiles
   where id = '14c72e08-5d82-471c-a037-b54d4b29bb4a'),
  'Utilisateur supprimé deleted', 'Le compte est anonymisé'
);
select is(
  (select email from auth.users where id = '14c72e08-5d82-471c-a037-b54d4b29bb4a'),
  'supprime-14c72e08-5d82-471c-a037-b54d4b29bb4a@wenzee.invalid', 'L’email de connexion aussi'
);
select is(
  (select count(*) from auth.identities where user_id = '14c72e08-5d82-471c-a037-b54d4b29bb4a'),
  0::bigint, 'Plus aucune identité de connexion'
);
select is(
  (select count(*) from public.quote_requests
   where client_id = '14c72e08-5d82-471c-a037-b54d4b29bb4a' and status in ('pending', 'quoted')),
  0::bigint, 'Plus aucune demande ouverte'
);

select * from finish();
rollback;
