-- Droits par défaut des rôles de l'API (anon, authenticated, service_role) sur le schéma public.
--
-- Toutes les migrations suivantes partent du comportement de Supabase en local : une nouvelle table, vue,
-- séquence ou fonction créée par `postgres` est ouverte à ces rôles, puis chaque migration RETIRE ce qui est
-- en trop (`revoke …`) et laisse les politiques RLS filtrer les lignes.
--
-- Un projet Supabase en ligne peut avoir l'option « exposer automatiquement les nouvelles tables » désactivée
-- (c'était le cas de wenzee-staging, 03/12/2026) : rien n'est ouvert, et le site reçoit « permission denied ».
-- On pose donc ces droits ici, en premier, pour que la base soit la même partout, quel que soit le réglage
-- du projet. La sécurité reste assurée par les `revoke` des migrations et par la RLS.

alter default privileges for role postgres in schema public
grant all on tables to anon, authenticated, service_role;

alter default privileges for role postgres in schema public
grant all on sequences to anon, authenticated, service_role;

alter default privileges for role postgres in schema public
grant all on functions to anon, authenticated, service_role;
