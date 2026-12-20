/*
 * L'envoi par Brevo (choix de Mouss, question n° 43) : son API « e-mail transactionnel ».
 * https://developers.brevo.com/reference/sendtransacemail
 * La clé (BREVO_API_KEY) reste dans les secrets des Edge Functions, jamais dans le dépôt.
 */

import type { EmailSender } from './queue.ts';

export const BREVO_API_URL = 'https://api.brevo.com/v3/smtp/email';

export function createBrevoSender(options: {
  apiKey: string;
  sender: { email: string; name: string };
  fetch?: typeof fetch;
  apiUrl?: string;
}): EmailSender {
  const { apiKey, sender, fetch: doFetch = fetch, apiUrl = BREVO_API_URL } = options;
  return async (email) => {
    const response = await doFetch(apiUrl, {
      method: 'POST',
      headers: {
        'api-key': apiKey,
        'content-type': 'application/json',
        accept: 'application/json',
      },
      body: JSON.stringify({
        sender,
        to: [
          email.to.name
            ? { email: email.to.email, name: email.to.name }
            : { email: email.to.email },
        ],
        subject: email.subject,
        htmlContent: email.html,
        textContent: email.text,
        tags: [email.tag],
      }),
    });
    if (response.ok) return { ok: true };
    const detail = (await response.text()).slice(0, 300);
    // 400 (adresse ou contenu refusés) : inutile de réessayer. 401/403 (clé), 429 (trop d'envois),
    // 5xx (Brevo en panne) : on réessaie plus tard.
    return {
      ok: false,
      permanent: response.status === 400,
      error: `Brevo ${response.status} : ${detail}`,
    };
  };
}
