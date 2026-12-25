-- Tests SQL (pgTAP) de decline_other_quotes (migration 20270102100000_refuser_autres_devis.sql) : qui peut l'appeler.
-- Le parcours complet est dans packages/common/src/api/contract/bookings.contract.ts.
-- Aïssatou (cliente) : ae57538d-… ; Compagnie Akwaba (profil 2511a0e5-…) lui a envoyé un devis ; Ibrahim (client) : 14c72e08-…
begin;
select plan(4);

create temp table akwaba on commit drop as
  select q.id from public.quotes q join public.quote_requests r on r.id = q.quote_request_id
  where r.client_id = 'ae57538d-15ec-4915-ae3e-dc28f5f33d53'
    and r.provider_id = '2511a0e5-594f-40b9-84db-e7a071b3854b' and q.status = 'sent';
grant select on akwaba to anon, authenticated;

set local role anon;
select throws_ok(
  $$ select public.decline_other_quotes(array(select id from akwaba)) $$, '42501', null, 'Non connecté : refusé'
);

set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "14c72e08-5d82-471c-a037-b54d4b29bb4a", "role": "authenticated"}', true);
select throws_ok(
  $$ select public.decline_other_quotes(array(select id from akwaba)) $$,
  'P0001', 'Devis introuvable.', 'Un autre client ne refuse pas ce devis'
);

select set_config('request.jwt.claims', '{"sub": "ae57538d-15ec-4915-ae3e-dc28f5f33d53", "role": "authenticated"}', true);
select throws_ok(
  $$ select public.decline_other_quotes('{}') $$, 'P0001', 'Devis introuvable.', 'Liste vide : refusée'
);
select lives_ok(
  $$ select public.decline_other_quotes(array(select id from akwaba)) $$, 'La cliente refuse le sien'
);

select * from finish();
rollback;
