-- Tests SQL (pgTAP) de la fiche d'un compte dans le back-office (A4 bis, 17/12/2026).
-- Admin : 61e91c19-… ; Aïssatou (cliente) : ae57538d-…
begin;
select plan(6);

-- ------------------------------------------------ Connectée en Aïssatou (pas admin)
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "ae57538d-15ec-4915-ae3e-dc28f5f33d53", "role": "authenticated"}', true);
select throws_ok(
  $$ select public.admin_user_activity('ae57538d-15ec-4915-ae3e-dc28f5f33d53') $$,
  'P0001', 'Réservé aux admins.', 'Une cliente ne lit pas la fiche d’un compte'
);

-- ------------------------------------------------ Connecté en admin
select set_config('request.jwt.claims', '{"sub": "61e91c19-97ac-428d-99fe-05a4395f324f", "role": "authenticated"}', true);
select ok(
  (public.admin_user_activity('ae57538d-15ec-4915-ae3e-dc28f5f33d53') ->> 'quoteRequestCount')::int > 0,
  'Les demandes d’Aïssatou sont comptées'
);
select ok(
  jsonb_array_length(public.admin_user_activity('ae57538d-15ec-4915-ae3e-dc28f5f33d53') -> 'quoteRequests') <= 5,
  'Au plus 5 dernières demandes'
);
select ok(
  not (public.admin_user_activity('ae57538d-15ec-4915-ae3e-dc28f5f33d53') -> 'quoteRequests' -> 0 ? 'message'),
  'Ni message ni adresse dans la fiche'
);
select ok(
  (public.admin_user_activity('ae57538d-15ec-4915-ae3e-dc28f5f33d53') ->> 'eventCount')::int > 0,
  'Ses événements sont comptés'
);
-- Les règles d'accès ne changent pas : l'admin ne lit toujours pas les demandes elles-mêmes.
select is(
  (select count(*)::int from public.quote_requests where client_id = 'ae57538d-15ec-4915-ae3e-dc28f5f33d53'),
  0, 'L’admin ne lit pas directement les demandes'
);

select * from finish();
rollback;
