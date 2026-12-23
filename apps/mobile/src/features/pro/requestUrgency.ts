import { pendingRequestFlag, type QuoteRequest } from '@afro/common';
import i18n from 'i18next';
import { requestStatus, type StatusTone } from '../messaging/requestStatus';

/**
 * Le badge d'une demande reçue, avec la même règle que le site (`pendingRequestFlag`) :
 * - en attente et bientôt expirée (moins de 48 h) : rouge « Expire dans 1 j », « Expire dans 5 h » ;
 * - en attente et reçue il y a moins de 48 h : soleil « Nouvelle » ;
 * - sinon : le badge habituel côté prestataire (« À traiter », « Devis envoyé », « Réservée »…).
 */
export function requestUrgency(
  request: Pick<QuoteRequest, 'status' | 'expiresAt' | 'createdAt'>,
  now: Date = new Date(),
): { label: string; tone: StatusTone | 'destructive' } {
  const flag = pendingRequestFlag(request, now);
  if (flag?.kind === 'new') return { label: i18n.t('pro.newRequest'), tone: 'sun' };
  if (flag?.kind === 'expiring') {
    const { unit, count } = flag;
    return {
      label: i18n.t(unit === 'hour' ? 'pro.expiresInHours' : 'pro.expiresIn', { count }),
      tone: 'destructive',
    };
  }
  return requestStatus(request, 'provider', now);
}
