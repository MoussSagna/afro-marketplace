-- Tests SQL (pgTAP) de la page « Prestataires » du back-office (A2 bis, 17/12/2026).
-- Admin : 61e91c19-… ; Aïssatou (cliente) : ae57538d-… ; Saveurs de Dakar : profil 4b1c53a7-… (SIRET, badge)
begin;
select plan(10);

-- ------------------------------------------------ Connectée en Aïssatou (pas admin)
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "ae57538d-15ec-4915-ae3e-dc28f5f33d53", "role": "authenticated"}', true);
select throws_ok(
  $$ select public.admin_update_provider('4b1c53a7-bc62-4957-8c03-3bbac013d761', 'unpublish', 'Pas d’accord du tout') $$,
  'P0001', 'Réservé aux admins.', 'Une cliente ne dépublie personne'
);

-- ------------------------------------------------ Connecté en admin
select set_config('request.jwt.claims', '{"sub": "61e91c19-97ac-428d-99fe-05a4395f324f", "role": "authenticated"}', true);
select is(
  (select is_pro_verified from public.admin_update_provider('4b1c53a7-bc62-4957-8c03-3bbac013d761', 'set_pro_verified', null, false)),
  false, 'Retirer le badge'
);
select throws_ok(
  $$ select public.admin_update_provider('4b1c53a7-bc62-4957-8c03-3bbac013d761', 'unpublish', 'Court') $$,
  'P0001', 'Explique pourquoi (10 caractères minimum)', 'Dépublier exige un motif'
);
select is(
  (select status::text from public.admin_update_provider('4b1c53a7-bc62-4957-8c03-3bbac013d761', 'unpublish', 'Photos sans rapport avec le métier.')),
  'suspended', 'Dépublier : en ligne → suspendu'
);
select is(
  (select note from public.moderation_actions where action = 'unpublish_profile' order by created_at desc limit 1),
  'Photos sans rapport avec le métier.', 'Le motif est au journal'
);
select throws_ok(
  $$ select public.admin_update_provider('4b1c53a7-bc62-4957-8c03-3bbac013d761', 'unpublish', 'Encore une fois, non.') $$,
  'P0001', 'Ce prestataire n’est pas en ligne.', 'On ne dépublie pas deux fois'
);
select is(
  (select status::text from public.admin_update_provider('4b1c53a7-bc62-4957-8c03-3bbac013d761', 'republish')),
  'published', 'Remettre en ligne'
);
select is(
  (select is_pro_verified from public.admin_update_provider('4b1c53a7-bc62-4957-8c03-3bbac013d761', 'set_pro_verified', null, true)),
  true, 'Redonner le badge (il y a un SIRET)'
);
select throws_ok(
  $$ select public.admin_update_provider('4b1c53a7-bc62-4957-8c03-3bbac013d761', 'supprimer') $$,
  'P0001', 'Action inconnue.', 'Action inconnue refusée'
);

-- ------------------------------------------------ Non connecté
reset role;
set local role anon;
select throws_ok(
  $$ select public.admin_update_provider('4b1c53a7-bc62-4957-8c03-3bbac013d761', 'republish') $$,
  '42501', null, 'Non connecté : fonction fermée'
);

select * from finish();
rollback;
