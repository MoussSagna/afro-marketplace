/*
 * Un passage de l'Edge Function `envoyer-push` : prendre la file, écrire chaque notification, l'envoyer,
 * noter le résultat. Comme pour les e-mails, la base et l'envoi sont passés en paramètres pour les tests.
 */

import type { RpcClient } from '../emails/queue.ts';
import { PUSH_TYPES, type PushContent, type PushToSend, renderPush } from './messages.ts';

export type PushOutcome = {
  result: 'sent' | 'retry' | 'failed';
  error?: string;
  /** Les téléphones qu'Expo ne connaît plus (app désinstallée) : la base les oublie. */
  deadTokens: string[];
};

export type PushSender = (tokens: string[], content: PushContent) => Promise<PushOutcome>;

export type PushQueue = {
  claim(limit: number): Promise<PushToSend[]>;
  record(id: string, outcome: PushOutcome): Promise<void>;
};

export type PushReport = Record<PushOutcome['result'], number>;

export async function processPushQueue(options: {
  queue: PushQueue;
  send: PushSender;
  limit?: number;
}): Promise<PushReport> {
  const { queue, send, limit = 50 } = options;
  const report: PushReport = { sent: 0, retry: 0, failed: 0 };

  for (const notification of await queue.claim(limit)) {
    let outcome: PushOutcome;
    if (!(PUSH_TYPES as readonly string[]).includes(notification.type)) {
      outcome = { result: 'failed', error: `Type inconnu : ${notification.type}`, deadTokens: [] };
    } else {
      try {
        outcome = await send(notification.tokens, renderPush(notification));
      } catch (error) {
        outcome = { result: 'retry', error: String(error), deadTokens: [] };
      }
    }
    await queue.record(notification.id, outcome);
    report[outcome.result] += 1;
  }
  return report;
}

/** La file, lue et écrite par les fonctions SQL de 20261224200000_envoi_push.sql (clé secrète). */
export function createSupabasePushQueue(db: RpcClient): PushQueue {
  return {
    async claim(limit) {
      const { data, error } = await db.rpc('claim_push_notifications', { p_limit: limit });
      if (error) throw new Error(`claim_push_notifications : ${error.message}`);
      return (data ?? []) as PushToSend[];
    },
    async record(id, { result, error, deadTokens }) {
      const { error: rpcError } = await db.rpc('record_push_notification', {
        p_id: id,
        p_result: result,
        p_error: error ?? null,
        p_dead_tokens: deadTokens,
      });
      if (rpcError) throw new Error(`record_push_notification : ${rpcError.message}`);
    },
  };
}
