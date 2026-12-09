-- Tests SQL (pgTAP) des comptes séparés client / prestataire (V2-1a).
-- Un compte prestataire n'a pas accès au côté client, même en appelant la base directement.
-- Saveurs de Dakar : compte 4c57866f-…, profil 4b1c53a7-… ; Studio Sankofa (publié) : cd487680-…
-- Aïssatou (cliente) : ae57538d-… ; son événement de démo : 4e8f5c2e-…
begin;
select plan(8);

-- ------------------------------------------------ Les comptes de démo existants
select results_eq(
  $$ select account_type::text, is_admin from public.profiles
     where id in ('ae57538d-15ec-4915-ae3e-dc28f5f33d53', '4c57866f-9825-4603-b41e-a352c0a571e9',
                  '61e91c19-97ac-428d-99fe-05a4395f324f')
     order by email $$,
  $$ values ('client', true), ('client', false), ('provider', false) $$,
  'Admin (à part, compte client), cliente, prestataire'
);

-- ------------------------------------------------ Connecté en Saveurs de Dakar (prestataire)
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "4c57866f-9825-4603-b41e-a352c0a571e9", "role": "authenticated"}', true);

select throws_ok(
  $$ select public.create_quote_request(
       'cd487680-935b-4f20-b4eb-b2653c4ea602', 'individual', 'birthday', current_date + 700,
       'Paris', '75011', 'Bonjour, je prépare un anniversaire, pouvez-vous me faire un devis ?') $$,
  'P0001', 'Réservé aux comptes client : un compte prestataire ne peut pas faire ça.',
  'Un prestataire ne demande pas de devis'
);
select throws_ok(
  $$ insert into public.events (type, name, date, city, postal_code, guest_count)
     values ('party', 'Ma fête', current_date + 30, 'Paris', '75011', 10) $$,
  'P0001', 'Réservé aux comptes client : un compte prestataire ne peut pas faire ça.',
  'Un prestataire ne crée pas d’événement'
);
select throws_ok(
  $$ insert into public.favorites (provider_id) values ('cd487680-935b-4f20-b4eb-b2653c4ea602') $$,
  'P0001', 'Réservé aux comptes client : un compte prestataire ne peut pas faire ça.',
  'Un prestataire n’ajoute pas de favori'
);
select is(
  (select count(*) from public.quote_requests where client_id = '4c57866f-9825-4603-b41e-a352c0a571e9'),
  0::bigint, 'Aucune demande n’a été créée à son nom'
);
select lives_ok(
  $$ select public.choose_my_account_type('client') $$,
  'Se déclarer client après coup : sans effet (pas d''erreur)'
);
select is(
  (select account_type::text from public.profiles where id = '4c57866f-9825-4603-b41e-a352c0a571e9'),
  'provider', 'Il reste prestataire'
);

-- ------------------------------------------------ Une cliente garde l'accès au côté client
select set_config('request.jwt.claims', '{"sub": "ae57538d-15ec-4915-ae3e-dc28f5f33d53", "role": "authenticated"}', true);
select lives_ok(
  $$ insert into public.favorites (provider_id) values ('cd487680-935b-4f20-b4eb-b2653c4ea602')
     on conflict do nothing $$,
  'Une cliente ajoute un favori'
);

select * from finish();
rollback;
