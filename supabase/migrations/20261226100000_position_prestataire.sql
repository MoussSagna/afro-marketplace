-- Position des prestataires (24/12/2026).
-- Le site et l'app enregistrent le centre de la ville du prestataire (API Géo) avec son profil, pour que
-- son rayon de déplacement serve à la recherche. Jusqu'ici, seule la démo avait des coordonnées : le
-- prestataire n'avait pas le droit d'écrire ces colonnes. Les règles d'accès ne changent pas (SON profil).
grant update (lat, lng) on public.provider_profiles to authenticated;
