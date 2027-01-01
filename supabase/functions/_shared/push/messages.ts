/*
 * Le texte des notifications push (PR P2, 24/12/2026) : un titre et une phrase, en français comme les
 * e-mails. Le `payload` vient de nos déclencheurs SQL ; une valeur absente donne un texte neutre.
 */

import { eventTypeLabel, formatEventDate, formatPrice } from '../emails/format.ts';

export const PUSH_TYPES = [
  'new_request',
  'new_quote',
  'quote_accepted',
  'booking_confirmed',
  'new_message',
  'new_need',
  'new_proposal',
  'need_filled',
] as const;
type PushType = (typeof PUSH_TYPES)[number];

/** Une notification à envoyer, telle que la renvoie `claim_push_notifications`. */
export type PushToSend = {
  id: string;
  type: PushType;
  payload: Record<string, unknown>;
  tokens: string[];
};

export type PushContent = {
  title: string;
  body: string;
  /** Lu par l'app quand on touche la notification : quel écran ouvrir. */
  data: Record<string, string>;
};

/** Les identifiants utiles à l'app ; le reste du payload n'a pas à passer par Expo. */
const DATA_KEYS = ['quoteRequestId', 'conversationId', 'bookingId', 'eventId', 'needId'];

export function renderPush({ type, payload }: Pick<PushToSend, 'type' | 'payload'>): PushContent {
  const text = (key: string, fallback = '') => {
    const value = payload[key];
    return typeof value === 'string' && value.trim() !== '' ? value.trim() : fallback;
  };
  const client = text('clientFirstName', 'Un client');
  const provider = text('providerName', 'Ton prestataire');
  const date = text('eventDate');
  const city = text('eventCity');
  const event = [
    eventTypeLabel(text('eventType')).toLowerCase(),
    date && `le ${formatEventDate(date)}`,
    city && `à ${city}`,
  ]
    .filter(Boolean)
    .join(' ');

  const data: Record<string, string> = { type };
  for (const key of DATA_KEYS) if (text(key)) data[key] = text(key);

  switch (type) {
    case 'new_request':
      return { title: 'Nouvelle demande de devis', body: `${client} : ${event}`, data };
    case 'new_quote': {
      const total = payload.totalAmount;
      const isUpdate = typeof payload.version === 'number' && payload.version > 1;
      return {
        title: isUpdate ? 'Devis modifié' : 'Tu as reçu un devis',
        body: typeof total === 'number' ? `${provider} : ${formatPrice(total)}` : provider,
        data,
      };
    }
    case 'quote_accepted':
      return { title: `${client} a accepté ton devis`, body: `Réservation : ${event}`, data };
    case 'booking_confirmed':
      return { title: 'Réservation confirmée', body: `${provider} : ${event}`, data };
    case 'new_need': {
      const category = text('categoryName');
      return {
        title: 'Un besoin pour toi',
        body: category ? `${category} : ${event}` : `Un client cherche un prestataire : ${event}`,
        data,
      };
    }
    case 'new_proposal': {
      const price = payload.priceFrom;
      const from = typeof price === 'number' ? `À partir de ${formatPrice(price)}. ` : '';
      return {
        title: `${text('providerName', 'Un prestataire')} se propose`,
        body: `${from}Lis son message et demande-lui un devis.`,
        data,
      };
    }
    case 'need_filled': {
      const need = text('needTitle');
      return {
        title: 'Ce besoin est pourvu',
        body: `Le client a choisi un autre prestataire${need && ` : ${need}`}`,
        data,
      };
    }
    case 'new_message':
      return { title: text('senderName', 'Wenzee'), body: 'T’a envoyé un message', data };
  }
}
