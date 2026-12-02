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
  /** L'identifiant d'un compte du jeu de démo, tel que l'API le voit (« user-aissatou » ou un uuid). */
  userId(seedUserId: string): string;
  /** Un identifiant qui n'existe pas (au bon format pour l'implémentation). */
  unknownUserId(): string;
  /** Le dernier code à 6 chiffres reçu par email à cette adresse. */
  lastCode(email: string): Promise<string>;
  /** À appeler avant de redemander un code (Supabase limite un envoi par seconde). */
  beforeResend(): Promise<void>;
}

/** Une adresse jamais utilisée, pour créer un compte de test. */
export function freshEmail(prefix = 'test'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}@example.com`;
}
