import { describe, expect, it } from 'vitest';
import {
  type NotificationToSend,
  renderNotificationEmail,
} from '../../../supabase/functions/_shared/emails/templates.ts';

const SITE = 'https://wenzee.test/';

function notification(
  type: NotificationToSend['type'],
  payload: Record<string, unknown>,
): NotificationToSend {
  return {
    id: 'n1',
    type,
    payload,
    recipientEmail: 'awa@wenzee.test',
    recipientFirstName: 'Awa',
  };
}

describe('les e-mails de notification', () => {
  it('nouvelle demande → le prestataire, avec le lien vers la demande dans son espace', () => {
    const email = renderNotificationEmail(
      notification('new_request', {
        quoteRequestId: 'r-42',
        clientFirstName: 'Aïssatou',
        eventType: 'birthday',
        eventDate: '2027-06-12',
        eventCity: 'Paris',
        guestCount: 40,
        expiresAt: '2026-12-26T10:00:00Z',
      }),
      SITE,
    );
    expect(email.subject).toBe('Nouvelle demande de devis : anniversaire le samedi 12 juin 2027');
    expect(email.html).toContain('href="https://wenzee.test/pro/demandes/r-42"');
    expect(email.text).toContain(
      'Bonjour Awa, Aïssatou t’a envoyé une demande de devis sur Wenzee.',
    );
    expect(email.text).toContain('Invités : 40 personnes');
    expect(email.text).toContain('Réponds avant samedi 26 décembre');
    expect(email.text).toContain(
      'Gérer mes e-mails : https://wenzee.test/pro/compte?rubrique=notifications',
    );
  });

  it('nouveau devis → le client, montant et validité', () => {
    const email = renderNotificationEmail(
      notification('new_quote', {
        quoteRequestId: 'r-42',
        providerName: 'Saveurs de Dakar',
        eventType: 'wedding',
        eventDate: '2027-06-12',
        version: 1,
        totalAmount: 100000,
        validUntil: '2027-01-08',
      }),
      SITE,
    );
    expect(email.subject).toBe('Saveurs de Dakar t’a envoyé un devis');
    expect(email.text).toContain('Montant : 1\u202f000\u00a0€');
    expect(email.text).toContain('Valable jusqu’au : vendredi 8 janvier 2027');
    expect(email.html).toContain('href="https://wenzee.test/espace/demandes/r-42"');
    expect(email.text).toContain('https://wenzee.test/espace/compte?rubrique=notifications');
  });

  it('nouvelle version d’un devis : l’objet le dit', () => {
    const email = renderNotificationEmail(
      notification('new_quote', { providerName: 'Saveurs de Dakar', version: 2 }),
      SITE,
    );
    expect(email.subject).toBe('Saveurs de Dakar a modifié son devis');
    expect(email.text).toContain('une nouvelle version (n° 2)');
  });

  it('réservation confirmée : un e-mail pour le prestataire, un pour le client', () => {
    const payload = {
      bookingId: 'b-1',
      providerName: 'Saveurs de Dakar',
      clientFirstName: 'Aïssatou',
      eventType: 'wedding',
      eventDate: '2027-06-12',
      eventCity: 'Lyon',
      totalAmount: 100000,
      depositAmount: 30000,
    };
    const pro = renderNotificationEmail(notification('quote_accepted', payload), SITE);
    expect(pro.subject).toBe('Aïssatou a accepté ton devis : réservation confirmée');
    expect(pro.html).toContain('href="https://wenzee.test/pro/reservations"');
    expect(pro.text).toContain('Acompte : 300\u00a0€');

    const client = renderNotificationEmail(notification('booking_confirmed', payload), SITE);
    expect(client.subject).toBe('Ta réservation avec Saveurs de Dakar est confirmée');
    expect(client.html).toContain('href="https://wenzee.test/espace/reservations"');
  });

  it('nouveau besoin → les prestataires concernés, avec le lien vers l’opportunité', () => {
    const email = renderNotificationEmail(
      notification('new_need', {
        needId: 'n-7',
        categoryName: 'DJ',
        eventType: 'wedding',
        eventDate: '2027-06-12',
        eventCity: 'Paris',
        closesOn: '2027-01-08',
      }),
      SITE,
    );
    expect(email.subject).toBe('Un client cherche un prestataire comme toi le samedi 12 juin 2027');
    expect(email.text).toContain('Recherche : DJ');
    expect(email.text).toContain('jusqu’au vendredi 8 janvier 2027');
    expect(email.html).toContain('href="https://wenzee.test/pro/opportunites/n-7"');
  });

  it('nouvelle proposition → le client, avec le lien vers son besoin', () => {
    const payload = {
      eventId: 'e-1',
      needId: 'n-7',
      needTitle: 'DJ pour notre mariage',
      providerName: 'DJ Makossa Vibes',
      priceFrom: 55000,
    };
    const email = renderNotificationEmail(notification('new_proposal', payload), SITE);
    expect(email.subject).toBe('DJ Makossa Vibes se propose pour ton événement');
    expect(email.text).toContain('Ton besoin : DJ pour notre mariage');
    expect(email.text).toContain('Prix : à partir de 550\u00a0€');
    expect(email.html).toContain('href="https://wenzee.test/evenements/e-1/besoins/n-7"');
    expect(email.text).toContain('https://wenzee.test/espace/compte?rubrique=notifications');
    // Sans prix : pas de ligne vide.
    const free = notification('new_proposal', { ...payload, priceFrom: null });
    expect(renderNotificationEmail(free, SITE).text).not.toContain('Prix');
  });

  it('besoin pourvu → les prestataires pas retenus', () => {
    const email = renderNotificationEmail(
      notification('need_filled', { needId: 'n-7', needTitle: 'DJ pour notre mariage' }),
      SITE,
    );
    expect(email.subject).toBe('Un besoin auquel tu as répondu est pourvu');
    expect(email.html).toContain('href="https://wenzee.test/pro/opportunites"');
  });

  it('échappe ce qu’écrivent les utilisateurs (pas de HTML glissé dans un e-mail)', () => {
    const email = renderNotificationEmail(
      notification('new_request', { clientFirstName: '<img src=x onerror=alert(1)>' }),
      SITE,
    );
    expect(email.html).not.toContain('<img src=x');
    expect(email.html).toContain('&lt;img src=x onerror=alert(1)&gt;');
  });

  it('reste lisible si le payload est incomplet', () => {
    const email = renderNotificationEmail(notification('new_request', {}), SITE);
    expect(email.subject).toBe('Nouvelle demande de devis : événement');
    expect(email.text).toContain('Un client t’a envoyé une demande de devis');
    expect(email.text).not.toContain('undefined');
  });
});
