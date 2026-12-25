/*
 * Les e-mails de notification (PR E2, 19/12/2026 ; « Publier un besoin » le 25/12/2026). Chaque notification de la table `notifications`
 * (posée par la base, PR E1) devient ici un objet, un HTML et un texte.
 *
 * Le `payload` vient de nos propres déclencheurs SQL (20261219100000_notifications.sql, 20261227100000_besoin_pourvu.sql) ; on le relit
 * quand même prudemment : une valeur absente donne un texte neutre plutôt qu'un e-mail cassé.
 */

import { eventTypeLabel, formatDayInParis, formatEventDate, formatPrice } from './format.ts';
import { type EmailLayout, renderLayout, renderText } from './layout.ts';
import { weeklyTasksEmail } from './weekly.ts';

export const NOTIFICATION_TYPES = [
  'new_request',
  'new_quote',
  'quote_accepted',
  'booking_confirmed',
  'new_need',
  'new_proposal',
  'need_filled',
  'weekly_tasks',
] as const;
type NotificationType = (typeof NOTIFICATION_TYPES)[number];

/** Une notification à envoyer, telle que la renvoie `claim_notification_emails`. */
export type NotificationToSend = {
  id: string;
  type: NotificationType;
  payload: Record<string, unknown>;
  recipientEmail: string;
  recipientFirstName: string;
};

export type RenderedEmail = { subject: string; html: string; text: string };

function text(payload: Record<string, unknown>, key: string, fallback = ''): string {
  const value = payload[key];
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : fallback;
}

function amount(payload: Record<string, unknown>, key: string): number | undefined {
  const value = payload[key];
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
}

/** Les lignes communes : type d'événement, date, ville, invités (seulement celles qu'on connaît). */
function eventDetails(payload: Record<string, unknown>): EmailLayout['details'] {
  const details: EmailLayout['details'] = [
    ['Événement', eventTypeLabel(text(payload, 'eventType'))],
  ];
  const date = text(payload, 'eventDate');
  if (date) details.push(['Date', formatEventDate(date)]);
  const city = text(payload, 'eventCity');
  if (city) details.push(['Lieu', city]);
  const guests = amount(payload, 'guestCount');
  if (guests) details.push(['Invités', guests === 1 ? '1 personne' : `${guests} personnes`]);
  return details;
}

/** Côté de la personne prévenue : son espace sur le site (`/pro` ou `/espace`). */
const SPACE: Record<NotificationType, '/pro' | '/espace'> = {
  new_request: '/pro',
  quote_accepted: '/pro',
  new_quote: '/espace',
  booking_confirmed: '/espace',
  new_need: '/pro',
  new_proposal: '/espace',
  need_filled: '/pro',
  weekly_tasks: '/espace',
};

function content(n: NotificationToSend, siteUrl: string): { subject: string; layout: EmailLayout } {
  const p = n.payload;
  const hello = `Bonjour ${n.recipientFirstName || ''}`.trim();
  const space = `${siteUrl}${SPACE[n.type]}`;
  const footer = {
    recipientEmail: n.recipientEmail,
    manageUrl: `${space}/compte?rubrique=notifications`,
  };
  const client = text(p, 'clientFirstName', 'Un client');
  const provider = text(p, 'providerName', 'Ton prestataire');
  const event = eventTypeLabel(text(p, 'eventType')).toLowerCase();
  const date = text(p, 'eventDate');
  const onDate = date ? ` le ${formatEventDate(date)}` : '';
  const requestId = encodeURIComponent(text(p, 'quoteRequestId'));
  const total = amount(p, 'totalAmount');
  const needId = encodeURIComponent(text(p, 'needId'));
  const needTitle = text(p, 'needTitle');

  switch (n.type) {
    case 'new_request': {
      const expiresAt = text(p, 'expiresAt');
      return {
        subject: `Nouvelle demande de devis : ${event}${onDate}`,
        layout: {
          preheader: `${client} attend ton devis.`,
          title: 'Nouvelle demande de devis',
          intro: `${hello}, ${client} t’a envoyé une demande de devis sur Wenzee.`,
          details: eventDetails(p),
          note: expiresAt
            ? `Réponds avant ${formatDayInParis(expiresAt)} : sans réponse, la demande expire.`
            : undefined,
          cta: { label: 'Voir la demande', url: `${space}/demandes/${requestId}` },
          footer,
        },
      };
    }
    case 'new_quote': {
      const version = amount(p, 'version') ?? 1;
      const validUntil = text(p, 'validUntil');
      const details = eventDetails(p);
      if (total !== undefined) details.push(['Montant', formatPrice(total)]);
      if (validUntil) details.push(['Valable jusqu’au', formatEventDate(validUntil)]);
      return {
        subject:
          version > 1 ? `${provider} a modifié son devis` : `${provider} t’a envoyé un devis`,
        layout: {
          preheader: 'Regarde le détail et réponds quand tu veux.',
          title: version > 1 ? 'Nouvelle version de ton devis' : 'Tu as reçu un devis',
          intro:
            version > 1
              ? `${hello}, ${provider} t’a envoyé une nouvelle version (n° ${version}) de son devis.`
              : `${hello}, ${provider} a répondu à ta demande avec un devis.`,
          details,
          note: 'Tu peux l’accepter, le refuser ou poser une question au prestataire dans la messagerie.',
          cta: { label: 'Voir le devis', url: `${space}/demandes/${requestId}` },
          footer,
        },
      };
    }
    case 'quote_accepted':
    case 'booking_confirmed': {
      const deposit = amount(p, 'depositAmount');
      const details = eventDetails(p);
      if (total !== undefined) details.push(['Montant', formatPrice(total)]);
      if (deposit) details.push(['Acompte', formatPrice(deposit)]);
      const forProvider = n.type === 'quote_accepted';
      return {
        subject: forProvider
          ? `${client} a accepté ton devis : réservation confirmée`
          : `Ta réservation avec ${provider} est confirmée`,
        layout: {
          preheader: forProvider ? 'La date est bloquée dans ton agenda.' : 'Bonne préparation !',
          title: 'Réservation confirmée',
          intro: forProvider
            ? `${hello}, bonne nouvelle : ${client} a accepté ton devis.`
            : `${hello}, ta réservation avec ${provider} est confirmée.`,
          details,
          note: forProvider
            ? 'La date est bloquée dans ton agenda. Vos coordonnées sont maintenant visibles l’un pour l’autre dans la messagerie.'
            : 'Les coordonnées du prestataire sont maintenant visibles dans la messagerie. Le paiement se règle directement avec lui.',
          cta: { label: 'Voir la réservation', url: `${space}/reservations` },
          footer,
        },
      };
    }
    case 'new_need': {
      const closesOn = text(p, 'closesOn');
      const category = text(p, 'categoryName');
      const details = eventDetails(p);
      if (category) details.unshift(['Recherche', category]);
      return {
        subject: `Un client cherche un prestataire comme toi${onDate}`,
        layout: {
          preheader: 'Propose-toi en quelques mots, c’est gratuit.',
          title: 'Un besoin pour toi',
          intro: `${hello}, un client vient de publier un besoin qui te correspond, à une date où tu es libre.`,
          details,
          note: closesOn ? `Tu peux te proposer jusqu’au ${formatEventDate(closesOn)}.` : undefined,
          cta: { label: 'Voir le besoin', url: `${space}/opportunites/${needId}` },
          footer,
        },
      };
    }
    case 'new_proposal': {
      const price = amount(p, 'priceFrom');
      const details: EmailLayout['details'] = needTitle ? [['Ton besoin', needTitle]] : [];
      if (price !== undefined) details.push(['Prix', `à partir de ${formatPrice(price)}`]);
      const eventId = encodeURIComponent(text(p, 'eventId'));
      const from = text(p, 'providerName', 'Un prestataire');
      return {
        subject: `${from} se propose pour ton événement`,
        layout: {
          preheader: 'Lis son message et demande-lui un devis s’il te plaît.',
          title: 'Nouvelle proposition',
          intro: `${hello}, ${from} a répondu au besoin que tu as publié.`,
          details,
          note: 'Une proposition n’est pas un devis : tu ne t’engages à rien. Demande un devis à ceux qui te plaisent.',
          cta: {
            label: 'Voir la proposition',
            url: `${siteUrl}/evenements/${eventId}/besoins/${needId}`,
          },
          footer,
        },
      };
    }
    case 'weekly_tasks':
      return weeklyTasksEmail({ payload: p, hello, siteUrl, footer });
    case 'need_filled':
      return {
        subject: 'Un besoin auquel tu as répondu est pourvu',
        layout: {
          preheader: 'Le client a choisi un autre prestataire.',
          title: 'Ce besoin est pourvu',
          intro: `${hello}, le client a choisi un autre prestataire cette fois. Merci de t’être proposé !`,
          details: needTitle ? [['Besoin', needTitle]] : [],
          note: 'D’autres clients cherchent peut-être un prestataire comme toi.',
          cta: { label: 'Voir les opportunités', url: `${space}/opportunites` },
          footer,
        },
      };
  }
}

/** La notification → l'e-mail prêt à partir. `siteUrl` sans « / » final (https://…vercel.app). */
export function renderNotificationEmail(n: NotificationToSend, siteUrl: string): RenderedEmail {
  const { subject, layout } = content(n, siteUrl.replace(/\/+$/, ''));
  return { subject, html: renderLayout(layout), text: renderText(layout) };
}
