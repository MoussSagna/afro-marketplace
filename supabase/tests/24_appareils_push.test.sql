-- Tests SQL (pgTAP) des téléphones qui reçoivent les notifications push (PR P1, 24/12/2026).
-- Aïssatou (cliente) : ae57538d-… ; Saveurs de Dakar : compte 4c57866f-…
begin;
select plan(14);

-- ------------------------------------------------ Non connecté
set local role anon;
select throws_ok('select * from public.push_devices', '42501', null, 'Non connecté : aucun téléphone lisible');
select throws_ok(
  $$ select public.register_push_device('ExponentPushToken[aaa]', 'ios') $$,
  '42501', null, 'Non connecté : impossible d’enregistrer un téléphone'
);

-- ------------------------------------------------ Aïssatou enregistre son téléphone
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "ae57538d-15ec-4915-ae3e-dc28f5f33d53", "role": "authenticated"}', true);
select lives_ok(
  $$ select public.register_push_device('ExponentPushToken[aaa]', 'ios') $$, 'Enregistrer un téléphone'
);
select lives_ok(
  $$ select public.register_push_device('ExponentPushToken[aaa]', 'ios') $$, '… deux fois : sans effet'
);
select results_eq(
  'select token, platform::text from public.push_devices',
  $$ values ('ExponentPushToken[aaa]', 'ios') $$, 'Elle lit son téléphone, une seule fois'
);
select throws_ok(
  $$ select public.register_push_device('n’importe quoi', 'ios') $$,
  '23514', null, 'Un jeton qui ne vient pas d’Expo est refusé'
);
select throws_ok(
  $$ insert into public.push_devices (token, user_id, platform)
     values ('ExponentPushToken[bbb]', 'ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'ios') $$,
  '42501', null, 'Interdit : écrire dans la table sans passer par la fonction'
);

-- ------------------------------------------------ Le prestataire n'y touche pas…
select set_config('request.jwt.claims', '{"sub": "4c57866f-9825-4603-b41e-a352c0a571e9", "role": "authenticated"}', true);
select is((select count(*) from public.push_devices), 0::bigint, 'Un autre compte ne voit pas ce téléphone');
delete from public.push_devices where token = 'ExponentPushToken[aaa]';
reset role;
select is((select count(*) from public.push_devices), 1::bigint, '… et ne peut pas le retirer');

-- ------------------------------------------------ … sauf s'il se connecte sur ce même téléphone
set local role authenticated;
select public.register_push_device('ExponentPushToken[aaa]', 'ios');
reset role;
select results_eq(
  'select token, user_id from public.push_devices',
  $$ values ('ExponentPushToken[aaa]', '4c57866f-9825-4603-b41e-a352c0a571e9'::uuid) $$,
  'Changement de compte sur le téléphone : il ne prévient plus que le nouveau compte'
);

-- ------------------------------------------------ 10 téléphones au plus
update public.push_devices set last_seen_at = now() - interval '1 year';
set local role authenticated;
select public.register_push_device('ExponentPushToken[t' || n || ']', 'android') from generate_series(1, 10) n;
select is((select count(*) from public.push_devices), 10::bigint, 'On garde 10 téléphones par compte');
select is(
  (select count(*) from public.push_devices where token = 'ExponentPushToken[aaa]'),
  0::bigint, '… le plus ancien est oublié'
);
delete from public.push_devices where token = 'ExponentPushToken[t1]';
select is((select count(*) from public.push_devices), 9::bigint, 'Retirer son téléphone (déconnexion)');

-- ------------------------------------------------ Suppression du compte (RGPD)
reset role;
update public.profiles set status = 'deleted' where id = '4c57866f-9825-4603-b41e-a352c0a571e9';
select is((select count(*) from public.push_devices), 0::bigint, 'Compte supprimé : ses téléphones sont oubliés');

select * from finish();
rollback;
