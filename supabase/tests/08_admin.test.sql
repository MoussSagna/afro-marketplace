-- Tests SQL (pgTAP) de l'administration (S9).
-- Admin : 61e91c19-… ; Aïssatou (cliente) : ae57538d-… ; Saveurs de Dakar : profil 4b1c53a7-…
begin;
select plan(16);

-- ------------------------------------------------ Non connecté
set local role anon;
select throws_ok('select * from public.moderation_actions', '42501', null, 'Non connecté : journal fermé');
select throws_ok('select public.admin_overview()', '42501', null, 'Non connecté : aucune fonction d’admin');

-- ------------------------------------------------ Connectée en Aïssatou (pas admin)
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "ae57538d-15ec-4915-ae3e-dc28f5f33d53", "role": "authenticated"}', true);
select throws_ok('select public.admin_overview()', 'P0001', 'Réservé aux admins.', 'Une cliente n’ouvre pas l’admin');
select throws_ok(
  $$ select public.admin_set_user_status('61e91c19-97ac-428d-99fe-05a4395f324f', 'banned', 'Pirate') $$,
  'P0001', 'Réservé aux admins.', 'Une cliente ne suspend personne'
);
select is((select count(*) from public.moderation_actions), 0::bigint, 'Elle ne lit pas le journal');
select is((select count(*) from public.profiles), 1::bigint, 'Elle ne lit que son propre compte');
select throws_ok(
  $$ select public.apply_user_status('61e91c19-97ac-428d-99fe-05a4395f324f', 'banned') $$,
  '42501', null, 'Les fonctions internes ne sont pas appelables directement'
);
select throws_ok(
  $$ insert into public.moderation_actions (admin_id, action, target_type, target_id)
     values ('ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'ban_user', 'user', gen_random_uuid()) $$,
  '42501', null, 'Interdit : écrire dans le journal'
);

-- ------------------------------------------------ Connecté en admin
select set_config('request.jwt.claims', '{"sub": "61e91c19-97ac-428d-99fe-05a4395f324f", "role": "authenticated"}', true);
select ok((select count(*) from public.profiles) > 1, 'L’admin lit les comptes');
select ok((select count(*) from public.moderation_actions) > 0, '… et le journal');
select is(
  (select count(*) from public.messages where not public.is_moderated_message(id)),
  0::bigint, 'Les messages restent privés : l’admin ne lit que ceux signalés'
);
select ok(public.admin_overview() ? 'open_reports', 'Vue d’ensemble');
select throws_ok(
  $$ update public.reports set status = 'resolved' $$,
  '42501', null, 'Même l’admin passe par admin_resolve_report'
);
select throws_ok(
  $$ select public.admin_moderate_provider('4b1c53a7-bc62-4957-8c03-3bbac013d761', 'validate') $$,
  'P0001', 'Ce profil n’est pas en attente de validation.', 'On ne revalide pas un profil publié'
);
select lives_ok(
  $$ select public.admin_set_user_status('4c57866f-9825-4603-b41e-a352c0a571e9', 'suspended', 'Test SQL') $$,
  'Suspendre le compte de Saveurs de Dakar…'
);
select is(
  (select status::text from public.provider_profiles where id = '4b1c53a7-bc62-4957-8c03-3bbac013d761'),
  'suspended', '… sort son profil de la recherche (et le journal le note)'
);

select * from finish();
rollback;
