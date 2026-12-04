-- S1 : socle du back-end Wenzee.
-- Aucune table métier ici : elles arrivent domaine par domaine (S2 comptes, S3 catalogue…).
-- On active seulement les extensions dont les PR suivantes auront besoin.

-- Recherche sans accents (« creole » trouve « créole »), utilisée par search_providers (S3).
create extension if not exists unaccent with schema extensions;

-- Le socle est prêt : une petite fonction publique qui le confirme.
-- Le client Supabase l'appelle pour vérifier qu'il parle bien à la base (test de fumée).
create or replace function public.ping()
returns text
language sql
stable
as $$
  select 'pong'::text;
$$;

grant execute on function public.ping() to anon, authenticated;
