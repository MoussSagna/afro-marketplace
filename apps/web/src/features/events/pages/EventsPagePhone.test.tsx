import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { simulatePhoneViewport } from '@/test/phoneViewport';
import { pinClockAtNoonUtc } from '@/test/noonClock';
import { renderRoute } from '@/test/renderRoute';

/** « Mes événements » sur téléphone : la loupe et le « + » de l'en-tête (maquette « 0. Mes événements »). */
simulatePhoneViewport();
pinClockAtNoonUtc();

const cards = () =>
  within(screen.getByRole('list', { name: 'Mes événements' })).getAllByTestId('event-card');

describe('Mes événements sur téléphone', () => {
  it('en-tête : le titre, sans Retour ; la loupe et « + » à droite', async () => {
    renderRoute('/evenements', { as: 'user-aissatou' });
    await screen.findByRole('list', { name: 'Mes événements' });
    expect(screen.getByRole('heading', { level: 1, name: 'Mes événements' })).toBeVisible();
    expect(screen.queryByRole('button', { name: /Retour/ })).toBeNull();
    // Le « + » de la page (celui de la barre révélée au défilement est caché en haut).
    expect(screen.getByRole('link', { name: 'Créer un événement' })).toHaveAttribute(
      'href',
      '/evenements/nouveau',
    );
    // Pas de champ tant que la loupe est fermée.
    expect(screen.queryByRole('searchbox')).toBeNull();
  });

  it('la loupe déplie la recherche et devient « Fermer la recherche » ; la refermer l’efface', async () => {
    renderRoute('/evenements', { as: 'user-aissatou' });
    await screen.findByRole('list', { name: 'Mes événements' });
    await userEvent.click(screen.getByRole('button', { name: 'Rechercher un événement' }));
    const close = screen.getByRole('button', { name: 'Fermer la recherche' });
    expect(close).toHaveAttribute('aria-expanded', 'true');
    const search = screen.getByRole('searchbox', { name: 'Rechercher un événement' });
    await waitFor(() => expect(search).toHaveFocus());
    await userEvent.type(search, 'maman');
    expect(cards()).toHaveLength(1);

    await userEvent.click(close);
    expect(screen.getByRole('button', { name: 'Rechercher un événement' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    await waitFor(() => expect(screen.queryByRole('searchbox')).toBeNull());
    expect(cards()).toHaveLength(4);
  });

  it('sans événement : le « + », pas de loupe', async () => {
    renderRoute('/evenements', { as: 'user-ibrahim' });
    await screen.findByRole('heading', { name: 'Aucun événement pour le moment' });
    expect(screen.getByRole('link', { name: 'Créer un événement' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Rechercher un événement' })).toBeNull();
  });
});
