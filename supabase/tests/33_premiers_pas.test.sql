-- Tests SQL (pgTAP) de profiles.getting_started_pending (migration 20270104100000_premiers_pas.sql).
-- Le parcours complet est dans packages/common/src/api/contract/myAccount.contract.ts.
-- Aïssatou (cliente) : ae57538d-… ; Ibrahim (client) : 14c72e08-…
begin;
select plan(4);

select is(
  (select getting_started_pending from public.profiles where id = 'ae57538d-15ec-4915-ae3e-dc28f5f33d53'),
  false, 'Un compte de démo ne voit pas la carte'
);
select col_default_is('public', 'profiles', 'getting_started_pending', 'true', 'Un nouveau compte la verra');

update public.profiles set getting_started_pending = true
where id in ('ae57538d-15ec-4915-ae3e-dc28f5f33d53', '14c72e08-5d82-471c-a037-b54d4b29bb4a');

set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "ae57538d-15ec-4915-ae3e-dc28f5f33d53", "role": "authenticated"}', true);
update public.profiles set getting_started_pending = false;
select is(
  (select getting_started_pending from public.profiles where id = 'ae57538d-15ec-4915-ae3e-dc28f5f33d53'),
  false, 'Chacun masque la sienne'
);
reset role;
select is(
  (select getting_started_pending from public.profiles where id = '14c72e08-5d82-471c-a037-b54d4b29bb4a'),
  true, 'Mais pas celle d''un autre'
);

select * from finish();
rollback;
