import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { simulatePhoneViewport } from '@/test/phoneViewport';
import { renderRoute } from '@/test/renderRoute';

simulatePhoneViewport();

const PRO = { as: 'user-saveurs-de-dakar' } as const;

/** 17/12/2026 : les rubriques ouvertes depuis le Profil ont toutes la flèche de retour, comme « Informations ». */
describe('Rubriques du Profil prestataire sur téléphone', () => {
  it.each([
    ['/pro/reservations', 'Réservations'],
    ['/pro/profil', 'Mon profil'],
    ['/pro/avis', 'Avis reçus'],
    ['/pro/compte?rubrique=informations', 'Informations personnelles'],
  ])('%s : flèche « Retour à Mon compte » et titre au centre', async (path, title) => {
    const { router } = renderRoute(path, PRO);
    // Une fois la page chargée (pendant le chargement, l'en-tête est déjà là, puis il est remplacé).
    if (path === '/pro/reservations') await screen.findByRole('tabpanel');
    expect(await screen.findByTestId('phone-section-header')).toHaveTextContent(title);
    await userEvent.click(screen.getByRole('link', { name: 'Retour à Mon compte' }));
    expect(router.state.location.pathname).toBe('/pro/compte');
  });
});
