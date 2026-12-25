import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { simulatePhoneViewport } from '@/test/phoneViewport';
import { renderRoute } from '@/test/renderRoute';

/** « Publier un besoin » sur téléphone : l'aperçu est un panneau du bas, d'où l'on publie. */
simulatePhoneViewport();

const FORM = '/evenements/evt-mariage-aissatou/besoins/nouveau?prestation=dj';

describe('« Publier un besoin » sur téléphone', () => {
  it('« Voir l’aperçu » vérifie la saisie, puis ouvre le panneau pour publier', async () => {
    const { router } = renderRoute(FORM, { as: 'user-aissatou' });
    await userEvent.type(await screen.findByLabelText('Titre'), 'DJ pour le brunch');
    expect(screen.queryByRole('button', { name: 'Publier mon besoin' })).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Voir l’aperçu' }));
    expect(await screen.findByText(/^Décris ton besoin \(/)).toBeVisible();
    expect(screen.queryByRole('dialog')).toBeNull();

    await userEvent.type(
      screen.getByLabelText('Décris ton besoin'),
      'Une ambiance douce pour le brunch du lendemain.',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Voir l’aperçu' }));
    const sheet = await screen.findByRole('dialog', { name: 'Ce que verront les prestataires' });
    expect(sheet).toHaveTextContent('DJ pour le brunch');
    await userEvent.click(within(sheet).getByRole('button', { name: 'Publier mon besoin' }));
    // Arrivé par un lien : on va à l'événement.
    expect(await screen.findByRole('region', { name: 'Mes besoins publiés (2)' })).toBeVisible();
    expect(router.state.location.search).toBe('?onglet=prestataires');
  });
});
