import { addDays } from '@afro/common';
import { mockDb } from '@afro/common/mocks';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { useMobileTabBarStore } from '@/stores/mobileTabBar';
import { usePhoneNavbarStore } from '@/stores/phoneNavbar';
import { simulatePhoneViewport } from '@/test/phoneViewport';
import { renderRoute } from '@/test/renderRoute';

/*
 * Le parcours « Créer un événement » sur téléphone : plein écran (ni navbar, ni barre d'onglets),
 * en-tête « Étape x sur 5 » avec retour et croix, « Continuer » collé en bas.
 */
simulatePhoneViewport();
beforeEach(() => sessionStorage.clear());

const today = () => mockDb.now().toISOString().slice(0, 10);
const next = () => userEvent.click(screen.getByRole('button', { name: /^Continuer/ }));

describe('Créer un événement sur téléphone', () => {
  it('en-tête, progression, retour : rien n’est perdu', async () => {
    renderRoute('/evenements/nouveau', { as: 'user-aissatou' });
    expect(await screen.findByText('Étape 1 sur 5')).toBeVisible();
    // Plein écran : la navbar et la barre d'onglets du site s'effacent.
    expect(usePhoneNavbarStore.getState().requests).toBeGreaterThan(0);
    expect(useMobileTabBarStore.getState().requests).toBeGreaterThan(0);
    // Pas de retour à l'étape 1 ; pas de colonne des étapes (ordinateur).
    expect(screen.queryByRole('button', { name: 'Étape précédente' })).not.toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Étapes' })).not.toBeInTheDocument();
    expect(screen.getByRole('progressbar', { name: 'Progression' })).toHaveAttribute(
      'aria-valuenow',
      '1',
    );

    await userEvent.click(screen.getByRole('radio', { name: /Baptême/ }));
    await next();
    expect(await screen.findByText('Étape 2 sur 5')).toBeVisible();
    await userEvent.type(screen.getByLabelText('Date'), addDays(today(), 40));
    await userEvent.type(screen.getByLabelText('Ville'), 'Lyon');
    await userEvent.type(screen.getByLabelText('Code postal'), '69003');
    await next();
    expect(await screen.findByText('Étape 3 sur 5')).toBeVisible();

    await userEvent.click(screen.getByRole('button', { name: 'Étape précédente' }));
    expect(await screen.findByLabelText('Ville')).toHaveValue('Lyon');
    expect(screen.getByLabelText('Nom de l’événement')).toHaveValue('Mon baptême');
  });

  it('la croix demande confirmation si le brouillon a changé, puis vide le brouillon', async () => {
    const { router } = renderRoute('/evenements/nouveau', { as: 'user-aissatou' });
    await userEvent.click(await screen.findByRole('radio', { name: /Mariage/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Quitter' }));
    const dialog = await screen.findByRole('dialog', { name: 'Quitter la création ?' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Quitter' }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/evenements'));
    expect(sessionStorage.getItem('wenzee:event-draft')).toBeNull();
  });

  it('sans changement, la croix quitte tout de suite', async () => {
    const { router } = renderRoute('/evenements/nouveau', { as: 'user-aissatou' });
    await userEvent.click(await screen.findByRole('button', { name: 'Quitter' }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/evenements'));
  });
});

describe('Le retour après l’enregistrement, sur téléphone', () => {
  const WEDDING = '/evenements/evt-mariage-aissatou';

  it('« Voir mon événement », puis la flèche retour : « Mes événements », pas la création', async () => {
    const { router } = renderRoute('/evenements', { as: 'user-aissatou' });
    await screen.findByRole('heading', { level: 1, name: 'Mes événements' });
    await router.navigate('/evenements/nouveau?cree=evt-mariage-aissatou');
    await userEvent.click(await screen.findByRole('link', { name: 'Voir mon événement' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Retour à mes événements' }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/evenements'));
    expect(router.state.location.search).toBe('');
  });

  it('« Modifier », Enregistrer, puis la flèche retour : « Mes événements », pas le formulaire', async () => {
    const { router } = renderRoute('/evenements', { as: 'user-aissatou' });
    await screen.findByRole('heading', { level: 1, name: 'Mes événements' });
    await router.navigate(WEDDING);
    await userEvent.click(await screen.findByRole('link', { name: 'Modifier' }));
    for (let step = 1; step <= 5; step++) {
      expect(await screen.findByText(`Étape ${step} sur 5`)).toBeVisible();
      await next();
    }
    await userEvent.click(
      await screen.findByRole('button', { name: 'Enregistrer les modifications' }),
    );
    await waitFor(() => expect(router.state.location.pathname).toBe(WEDDING));
    await userEvent.click(await screen.findByRole('button', { name: 'Retour à mes événements' }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/evenements'));
  });
});
