import { addDays } from '@afro/common';
import { mockDb } from '@afro/common/mocks';
import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { fakeVisualViewport } from '@/test/fakeVisualViewport';
import { simulatePhoneViewport } from '@/test/phoneViewport';
import { renderRoute } from '@/test/renderRoute';

/*
 * Retour de test de Mouss (11/12/2026) : sur téléphone, pendant la saisie, la barre « Passer / Continuer » du bas
 * remontait au-dessus du clavier et prenait la place du champ. Elle se cache tant que le clavier est ouvert.
 */
simulatePhoneViewport();
const { resizeViewport } = fakeVisualViewport();
beforeEach(() => sessionStorage.clear());

describe('Créer un événement sur téléphone : clavier ouvert', () => {
  it('la barre du bas se cache pendant la saisie et revient quand le clavier se ferme', async () => {
    renderRoute('/evenements/nouveau', { as: 'user-aissatou' });
    await userEvent.click(await screen.findByRole('radio', { name: /Baptême/ }));
    await userEvent.click(screen.getByRole('button', { name: /^Continuer/ }));
    const name = await screen.findByLabelText('Nom de l’événement');
    expect(name).toHaveAttribute('enterkeyhint', 'next');

    const actions = screen.getByTestId('phone-flow-actions');
    act(() => name.focus());
    resizeViewport(480); // le clavier monte
    expect(actions).not.toBeVisible();

    resizeViewport(844); // le clavier se referme (touche « retour » d'Android)
    expect(actions).toBeVisible();
    expect(screen.getByRole('button', { name: /^Continuer/ })).toBeVisible();
  });

  it('touche « Suivant » du clavier : l’étape est validée même barre cachée', async () => {
    renderRoute('/evenements/nouveau', { as: 'user-aissatou' });
    await userEvent.click(await screen.findByRole('radio', { name: /Baptême/ }));
    await userEvent.click(screen.getByRole('button', { name: /^Continuer/ }));
    expect(await screen.findByText('Étape 2 sur 5')).toBeVisible();
    await userEvent.type(
      screen.getByLabelText('Date'),
      addDays(mockDb.now().toISOString().slice(0, 10), 40),
    );
    await userEvent.type(screen.getByLabelText('Ville'), 'Lyon');
    await userEvent.type(screen.getByLabelText('Code postal'), '69003');
    resizeViewport(480);
    expect(screen.getByTestId('phone-flow-actions')).not.toBeVisible();
    await userEvent.keyboard('{Enter}');
    expect(await screen.findByText('Étape 3 sur 5')).toBeVisible();
    // Le champ a disparu avec l'étape : le clavier se ferme, la barre revient.
    resizeViewport(844);
    expect(screen.getByTestId('phone-flow-actions')).toBeVisible();
  });
});
