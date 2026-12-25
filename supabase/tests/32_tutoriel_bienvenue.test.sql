-- Tests SQL (pgTAP) de profiles.tutorial_pending (migration 20270103100000_tutoriel_bienvenue.sql).
-- Le parcours complet est dans packages/common/src/api/contract/myAccount.contract.ts.
-- Aïssatou (cliente) : ae57538d-… ; Ibrahim (client) : 14c72e08-…
begin;
select plan(4);

select is(
  (select tutorial_pending from public.profiles where id = 'ae57538d-15ec-4915-ae3e-dc28f5f33d53'),
  false, 'Un compte de démo ne voit pas le tutoriel'
);
select col_default_is('public', 'profiles', 'tutorial_pending', 'true', 'Un nouveau compte le verra');

update public.profiles set tutorial_pending = true
where id in ('ae57538d-15ec-4915-ae3e-dc28f5f33d53', '14c72e08-5d82-471c-a037-b54d4b29bb4a');

set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "ae57538d-15ec-4915-ae3e-dc28f5f33d53", "role": "authenticated"}', true);
update public.profiles set tutorial_pending = false;
select is(
  (select tutorial_pending from public.profiles where id = 'ae57538d-15ec-4915-ae3e-dc28f5f33d53'),
  false, 'Chacun marque le sien comme vu'
);
reset role;
select is(
  (select tutorial_pending from public.profiles where id = '14c72e08-5d82-471c-a037-b54d4b29bb4a'),
  true, 'Mais pas celui d''un autre'
);

select * from finish();
rollback;
