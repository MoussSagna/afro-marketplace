// Point d'entrée `@afro/common/supabase` : séparé pour que supabase-js ne soit
// chargé que par les apps qui l'utilisent vraiment (pas en mode mock).
export * from './createSupabaseApiClient';
export * from './withNotImplemented';
