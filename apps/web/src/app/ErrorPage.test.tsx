import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { pageExit } from '@/lib/leavePage';
import { routes } from './routes';

/** Une page qui plante, affichée avec la vraie route racine du site. */
function renderCrash() {
  const crash = new TypeError('x is undefined');
  const onError = vi.fn();
  const Broken = () => {
    throw crash;
  };
  const router = createMemoryRouter([
    {
      ErrorBoundary: routes[0]!.ErrorBoundary,
      children: [{ path: '/', element: <Broken /> }],
    },
  ]);
  render(<RouterProvider router={router} onError={onError} />);
  return { crash, onError };
}

describe('page « Un problème est survenu »', () => {
  afterEach(() => vi.restoreAllMocks());

  it('remplace une page qui plante, en français et sans détail technique', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { crash, onError } = renderCrash();

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Un problème est survenu' }),
    ).toBeInTheDocument();
    expect(document.body).not.toHaveTextContent('x is undefined');
    expect(document.title).toBe('Un problème est survenu · Wenzee');
    // L'erreur arrive quand même au suivi des erreurs.
    expect(onError.mock.calls[0]?.[0]).toBe(crash);
  });

  it('propose de recharger, ou de revenir à l’accueil', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const reload = vi.spyOn(pageExit, 'reload').mockImplementation(() => {});
    renderCrash();

    await userEvent.click(await screen.findByRole('button', { name: 'Recharger la page' }));
    expect(reload).toHaveBeenCalledOnce();
    expect(screen.getByRole('link', { name: 'Retour à l’accueil' })).toHaveAttribute('href', '/');
  });
});
