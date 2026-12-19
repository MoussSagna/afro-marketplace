/*
 * Un passage de l'Edge Function `envoyer-emails` : prendre la file, écrire chaque e-mail,
 * l'envoyer, noter le résultat. Sans Deno ni Supabase ici : la base et l'envoi sont passés en
 * paramètres, pour pouvoir tester ce code avec Vitest (faux envoi) et contre Supabase local.
 */

import {
  NOTIFICATION_TYPES,
  type NotificationToSend,
  renderNotificationEmail,
} from './templates.ts';

export type EmailResult = 'sent' | 'retry' | 'failed' | 'disabled';

/** Ce que l'envoi répond : envoyé, ou l'erreur et si elle est définitive (adresse refusée…). */
type SendResult = { ok: true } | { ok: false; permanent: boolean; error: string };

export type OutgoingEmail = {
  to: { email: string; name?: string };
  subject: string;
  html: string;
  text: string;
  /** Le type de notification, pour retrouver les envois dans Brevo. */
  tag: string;
};

export type EmailSender = (email: OutgoingEmail) => Promise<SendResult>;

export type EmailQueue = {
  claim(limit: number): Promise<NotificationToSend[]>;
  record(id: string, result: EmailResult, error?: string): Promise<void>;
};

export type QueueReport = Record<EmailResult, number>;

/** Les comptes de démo ont des adresses en @example.com : on ne leur écrit jamais. */
const DEMO_EMAIL_DOMAINS = ['example.com'];

function isIgnored(email: string, ignoredDomains: readonly string[]): boolean {
  const domain = email.split('@').pop()?.toLowerCase() ?? '';
  return ignoredDomains.some((ignored) => domain === ignored || domain.endsWith(`.${ignored}`));
}

export async function processEmailQueue(options: {
  queue: EmailQueue;
  send: EmailSender;
  siteUrl: string;
  ignoredDomains?: readonly string[];
  limit?: number;
}): Promise<QueueReport> {
  const { queue, send, siteUrl, ignoredDomains = DEMO_EMAIL_DOMAINS, limit = 50 } = options;
  const report: QueueReport = { sent: 0, retry: 0, failed: 0, disabled: 0 };
  const note = async (id: string, result: EmailResult, error?: string) => {
    await queue.record(id, result, error);
    report[result] += 1;
  };

  for (const notification of await queue.claim(limit)) {
    if (!(NOTIFICATION_TYPES as readonly string[]).includes(notification.type)) {
      await note(notification.id, 'failed', `Type inconnu : ${notification.type}`);
      continue;
    }
    if (isIgnored(notification.recipientEmail, ignoredDomains)) {
      await note(notification.id, 'disabled', 'Adresse de démo : pas d’e-mail.');
      continue;
    }
    const email = renderNotificationEmail(notification, siteUrl);
    let result: SendResult;
    try {
      result = await send({
        to: {
          email: notification.recipientEmail,
          name: notification.recipientFirstName || undefined,
        },
        subject: email.subject,
        html: email.html,
        text: email.text,
        tag: notification.type,
      });
    } catch (error) {
      result = { ok: false, permanent: false, error: String(error) };
    }
    if (result.ok) await note(notification.id, 'sent');
    else await note(notification.id, result.permanent ? 'failed' : 'retry', result.error);
  }
  return report;
}

/** Le strict nécessaire d'un client Supabase (supabase-js) pour la file. */
export type RpcClient = {
  rpc(
    fn: string,
    args?: Record<string, unknown>,
  ): PromiseLike<{ data: unknown; error: { message: string } | null }>;
};

type ClaimedRow = {
  id: string;
  type: NotificationToSend['type'];
  payload: Record<string, unknown> | null;
  recipient_email: string;
  recipient_first_name: string | null;
};

/** La file, lue et écrite par les fonctions SQL de 20261219200000_envoi_emails.sql (clé secrète). */
export function createSupabaseEmailQueue(db: RpcClient): EmailQueue {
  return {
    async claim(limit) {
      const { data, error } = await db.rpc('claim_notification_emails', { p_limit: limit });
      if (error) throw new Error(`claim_notification_emails : ${error.message}`);
      return ((data ?? []) as ClaimedRow[]).map((row) => ({
        id: row.id,
        type: row.type,
        payload: row.payload ?? {},
        recipientEmail: row.recipient_email,
        recipientFirstName: row.recipient_first_name ?? '',
      }));
    },
    async record(id, result, error) {
      const { error: rpcError } = await db.rpc('record_notification_email', {
        p_id: id,
        p_result: result,
        p_error: error ?? null,
      });
      if (rpcError) throw new Error(`record_notification_email : ${rpcError.message}`);
    },
  };
}

/**
 * Un `RpcClient` en simple fetch vers l'API de la base (PostgREST), sans supabase-js : l'Edge Function
 * n'a ainsi aucune dépendance à télécharger. `key` = la clé secrète (service_role).
 */
export function createRestRpcClient(options: {
  url: string;
  key: string;
  fetch?: typeof fetch;
}): RpcClient {
  const { url, key, fetch: doFetch = fetch } = options;
  // Les nouvelles clés (sb_secret_…) passent seulement par « apikey » ; les anciennes (JWT) aussi par Authorization.
  const headers: Record<string, string> = key.startsWith('sb_')
    ? { apikey: key }
    : { apikey: key, authorization: `Bearer ${key}` };
  return {
    async rpc(fn, args = {}) {
      const response = await doFetch(`${url.replace(/\/+$/, '')}/rest/v1/rpc/${fn}`, {
        method: 'POST',
        headers: { ...headers, 'content-type': 'application/json' },
        body: JSON.stringify(args),
      });
      const body = await response.text();
      if (!response.ok) return { data: null, error: { message: `${response.status} ${body}` } };
      return { data: body ? JSON.parse(body) : null, error: null };
    },
  };
}
