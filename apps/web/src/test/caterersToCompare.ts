import type { MockData } from '@afro/common/mocks';

const EVENT = 'evt-mariage-aissatou';
const DAY = 24 * 60 * 60 * 1000;

/** Prix, validité (en jours, négatif : expiré), acompte et lignes de chaque devis. */
const QUOTES = [
  {
    slug: 'saveurs-de-dakar',
    validFor: 16,
    depositRate: 30,
    conditions: 'Vaisselle fournie. Service jusqu’à minuit.',
    lines: [
      ['Buffet : 2 entrées, 2 plats, 1 dessert', 150, 3000],
      ['Boissons sans alcool', 150, 400],
      ['Serveurs', 4, 15000],
      ['Livraison', 1, 10000],
    ],
  },
  {
    slug: 'chez-tantie-adjoua',
    validFor: 11,
    depositRate: 20,
    conditions: 'Vaisselle non fournie.',
    lines: [
      ['Buffet : 1 entrée, 2 plats', 150, 2600],
      ['Desserts', 150, 400],
      ['Livraison et installation', 1, 20000],
    ],
  },
  {
    slug: 'naija-kitchen-events',
    validFor: 5,
    depositRate: 40,
    conditions: 'Boissons en supplément.',
    lines: [
      ['Menu complet servi à table', 150, 3800],
      ['Vaisselle et nappes', 150, 500],
    ],
  },
] as const;

/**
 * Les traiteurs de la maquette du comparateur, pour le mariage d'Aïssatou : 5 800 €, 4 700 € et 6 450 €, et
 * Yaoundé Grill qui n'a pas encore répondu. La démo, elle, n'a pas deux devis du même métier.
 * `naijaExpired` : le devis de Naija Kitchen Events a expiré hier. Partagé par les tests et par Playwright
 * (aucun import du code de l'application).
 */
export function addCaterersToCompare(data: MockData, { naijaExpired = false } = {}) {
  const now = Date.now();
  const createdAt = new Date(now - 2 * DAY).toISOString();
  const stamps = { createdAt, updatedAt: createdAt };
  const model = data.quoteRequests.find(
    (r) =>
      r.id ===
      data.eventProviders.find((l) => l.eventId === EVENT && l.quoteRequestId)?.quoteRequestId,
  )!;
  const providerOf = (slug: string) => data.providers.find((p) => p.slug === slug)!;

  /** La demande envoyée à un traiteur : celle de la démo si elle existe, sinon une nouvelle. */
  function requestTo(slug: string) {
    const provider = providerOf(slug);
    const known = data.eventProviders.find(
      (l) => l.eventId === EVENT && l.providerId === provider.id,
    );
    const existing = data.quoteRequests.find((r) => r.id === known?.quoteRequestId);
    if (existing) return existing;
    const request = {
      ...model,
      ...stamps,
      id: `qr-${slug}`,
      providerId: provider.id,
      guestCount: 150,
      status: 'pending' as const,
      expiresAt: new Date(now + 5 * DAY).toISOString(),
    };
    data.quoteRequests.push(request);
    data.conversations.push({
      ...data.conversations[0]!,
      ...stamps,
      id: `conv-${slug}`,
      quoteRequestId: request.id,
      clientId: request.clientId,
      providerUserId: provider.userId,
      lastMessageAt: createdAt,
      unreadCountClient: 0,
      unreadCountProvider: 0,
    });
    data.eventProviders.push({
      ...stamps,
      id: `evp-${slug}`,
      eventId: EVENT,
      providerId: provider.id,
      quoteRequestId: request.id,
      retained: false,
    });
    return request;
  }

  for (const { slug, validFor, depositRate, conditions, lines } of QUOTES) {
    const request = requestTo(slug);
    request.status = 'quoted';
    const id = `quote-${slug}`;
    const days = slug === 'naija-kitchen-events' && naijaExpired ? -1 : validFor;
    data.quotes.push({
      ...stamps,
      id,
      quoteRequestId: request.id,
      version: 1,
      lines: lines.map(([label, quantity, unitPrice], index) => ({
        id: `${id}-${index}`,
        quoteId: id,
        label,
        quantity,
        unitPrice,
      })),
      totalAmount: lines.reduce((sum, [, quantity, price]) => sum + quantity * price, 0),
      depositRate,
      validUntil: new Date(now + days * DAY).toISOString().slice(0, 10),
      conditions,
      status: 'sent',
    });
  }
  requestTo('yaounde-grill');
}
