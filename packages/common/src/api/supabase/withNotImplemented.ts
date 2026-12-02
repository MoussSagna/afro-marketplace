import { ApiError, type ApiClient } from '../ApiClient';

/** Code d'erreur d'une opération pas encore écrite côté Supabase. */
export const NOT_IMPLEMENTED = 'not_implemented';

/**
 * Complète un ApiClient partiel : les opérations déjà écrites sont utilisées,
 * les autres rejettent avec une `ApiError` 501 « not_implemented ».
 *
 * Pourquoi : le client Supabase se construit domaine par domaine (S2 comptes,
 * S3 catalogue…). Entre deux PR, il doit quand même respecter toute l'interface
 * `ApiClient`, et une opération manquante doit se voir tout de suite.
 */
export function withNotImplemented(implemented: Partial<ApiClient>): ApiClient {
  return new Proxy(implemented, {
    get(target, name, receiver) {
      if (typeof name !== 'string' || name in target) {
        return Reflect.get(target, name, receiver);
      }
      // `then` : sans ce garde-fou, `await client` croirait avoir affaire à une promesse.
      if (name === 'then') return undefined;
      return () =>
        Promise.reject(
          new ApiError(501, `« ${name} » n'est pas encore branché sur Supabase.`, NOT_IMPLEMENTED),
        );
    },
  }) as ApiClient;
}
