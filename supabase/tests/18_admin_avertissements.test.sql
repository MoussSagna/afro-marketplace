-- Tests SQL (pgTAP) des avertissements de l'équipe (A3 bis, 17/12/2026).
-- Admin : 61e91c19-… ; Aïssatou (cliente) : ae57538d-…
begin;
select plan(7);

-- Un avertissement pour Aïssatou, et un pour un autre compte (écrits ici sans passer par l'admin).
insert into public.user_warnings (id, user_id, admin_id, message) values
  ('00000000-0000-4000-8000-0000000000a1', 'ae57538d-15ec-4915-ae3e-dc28f5f33d53',
   '61e91c19-97ac-428d-99fe-05a4395f324f', 'Merci de rester courtoise.'),
  ('00000000-0000-4000-8000-0000000000a2',
   (select id from public.profiles
    where id not in ('ae57538d-15ec-4915-ae3e-dc28f5f33d53', '61e91c19-97ac-428d-99fe-05a4395f324f')
    limit 1),
   '61e91c19-97ac-428d-99fe-05a4395f324f', 'Merci de rester courtois.');

-- ------------------------------------------------ Connectée en Aïssatou (pas admin)
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "ae57538d-15ec-4915-ae3e-dc28f5f33d53", "role": "authenticated"}', true);
select is(
  (select array_agg(message) from public.user_warnings),
  array['Merci de rester courtoise.'],
  'Chacun ne lit que ses avertissements'
);
select throws_ok(
  $$ insert into public.user_warnings (user_id, admin_id, message)
     values ('ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'Je m’avertis moi-même') $$,
  '42501', null, 'Personne n’écrit d’avertissement directement'
);
select throws_ok(
  $$ select public.acknowledge_warning('00000000-0000-4000-8000-0000000000a2') $$,
  'P0001', 'Avertissement introuvable.', 'On ne marque pas lu l’avertissement d’un autre'
);
select lives_ok(
  $$ select public.acknowledge_warning('00000000-0000-4000-8000-0000000000a1') $$,
  '« J’ai compris »'
);
select isnt(
  (select acknowledged_at from public.user_warnings where id = '00000000-0000-4000-8000-0000000000a1'),
  null, 'L’avertissement est marqué lu'
);
select throws_ok(
  $$ select public.hide_report_target('61e91c19-97ac-428d-99fe-05a4395f324f', null::public.reports) $$,
  '42501', null, 'Masquer un contenu passe toujours par admin_resolve_report'
);

-- ------------------------------------------------ Connecté en admin
select set_config('request.jwt.claims', '{"sub": "61e91c19-97ac-428d-99fe-05a4395f324f", "role": "authenticated"}', true);
select is(
  (select count(*)::int from public.user_warnings
   where id in ('00000000-0000-4000-8000-0000000000a1', '00000000-0000-4000-8000-0000000000a2')),
  2, 'L’admin lit tous les avertissements'
);

select * from finish();
rollback;
