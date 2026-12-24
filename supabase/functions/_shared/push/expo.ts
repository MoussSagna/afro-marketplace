/*
 * L'envoi par le service push d'Expo, qui transmet à Apple et à Google.
 * https://docs.expo.dev/push-notifications/sending-notifications/
 *
 * Expo répond un « ticket » par téléphone, dans le même ordre : reçu, ou refusé et pourquoi. « Reçu » veut
 * dire reçu par Expo, pas encore affiché sur le téléphone.
 */

import type { PushSender } from './queue.ts';

export const EXPO_PUSH_URL = 'https://exp.host/--/api/v2/push/send';

/** Un téléphone éteint plus d'un jour ne reçoit pas les vieilles notifications en se rallumant. */
const ONE_DAY = 24 * 60 * 60;

type Ticket = { status: 'ok' | 'error'; message?: string; details?: { error?: string } };

export function createExpoSender(
  options: {
    /** Facultatif : seulement si « Enhanced push security » est activé dans le compte Expo. */
    accessToken?: string;
    fetch?: typeof fetch;
  } = {},
): PushSender {
  const { accessToken, fetch: doFetch = fetch } = options;
  return async (tokens, content) => {
    const response = await doFetch(EXPO_PUSH_URL, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        accept: 'application/json',
        ...(accessToken ? { authorization: `Bearer ${accessToken}` } : {}),
      },
      body: JSON.stringify(
        tokens.map((to) => ({
          to,
          ...content,
          sound: 'default',
          priority: 'high',
          ttl: ONE_DAY,
        })),
      ),
    });
    const body = await response.text();
    if (!response.ok) {
      return {
        result: response.status === 400 ? 'failed' : 'retry',
        error: `Expo ${response.status} : ${body.slice(0, 300)}`,
        deadTokens: [],
      };
    }
    const tickets = (JSON.parse(body) as { data?: Ticket[] }).data ?? [];
    const deadTokens = tokens.filter(
      (_, index) => tickets[index]?.details?.error === 'DeviceNotRegistered',
    );
    // Un seul téléphone prévenu suffit : réessayer préviendrait celui-là deux fois.
    if (tickets.some((ticket) => ticket.status === 'ok')) return { result: 'sent', deadTokens };
    const error = tickets.map((ticket) => ticket.message ?? 'Erreur inconnue').join(' ; ');
    return {
      result: deadTokens.length === tokens.length ? 'failed' : 'retry',
      error: `Expo : ${error || 'réponse vide'}`,
      deadTokens,
    };
  };
}
