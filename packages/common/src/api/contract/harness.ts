import type { ApiClient } from '../ApiClient';

/**
 * Tests de contrat : les MÊMES scénarios sont joués contre le faux serveur (mocks MSW)
 * et contre Supabase local. Chaque implémentation fournit ce « harnais » ; les scénarios
 * (fichiers *.contract.ts) ne connaissent que lui et l'ApiClient.
 *
 * Si un scénario passe sur les deux, les écrans se comportent pareil sur les deux.
 */
export interface ContractHarness {
  /** Un client neuf, sans session. Il garde la session ouverte par ses propres appels. */
  newClient(): ApiClient;
  /** L’identifiant d’un élément du jeu de démo, tel que l’API le voit (« user-aissatou » ou un uuid). */
  id(seedId: string): string;
  /** Un identifiant qui n'existe pas (au bon format pour l'implémentation). */
  unknownUserId(): string;
  /** Le dernier code à 6 chiffres reçu par email à cette adresse. */
  lastCode(email: string): Promise<string>;
  /** À appeler avant de redemander un code (Supabase limite un envoi par seconde). */
  beforeResend(): Promise<void>;
  /**
   * Fait « passer » la date d'une réservation (la veille), comme si l'événement avait eu lieu :
   * c'est la seule façon de tester un avis sans attendre. Hors API (accès direct à la base).
   */
  backdateBooking(bookingId: string): Promise<void>;
  /** Supprime un avis de test (la note du prestataire redevient celle de la démo). Hors API. */
  deleteReview(reviewId: string): Promise<void>;
}

/** Une adresse jamais utilisée, pour créer un compte de test. */
export function freshEmail(prefix = 'test'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}@example.com`;
}
