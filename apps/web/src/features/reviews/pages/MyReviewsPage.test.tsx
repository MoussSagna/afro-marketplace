import { mockDb } from '@afro/common/mocks';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { renderRoute } from '@/test/renderRoute';
import { server } from '@/test/server';

/** Aïssatou : une réservation terminée chez Douceurs Créoles, sans avis (scénario de démo n° 4). */
const CLIENT = 'user-aissatou';
const PATH = '/espace/avis';

/** Un client de démo qui a déjà écrit au moins un avis, et cet avis. */
function writtenReview() {
  const review = mockDb.data.reviews[0]!;
  const provider = mockDb.data.providers.find((p) => p.id === review.providerId)!;
  return { review, name: `Ton avis sur ${provider.displayName}`, provider };
}

describe('Mes avis (client)', () => {
  it('un avis à laisser : le formulaire, puis retour à « Mes avis »', async () => {
    const { router } = renderRoute(PATH, { as: CLIENT });
    const toReview = await screen.findByRole('region', { name: 'À laisser (1)' });
    expect(within(toReview).getByText('Douceurs Créoles')).toBeVisible();
    expect(screen.getByText('Tu n’as pas encore laissé d’avis.')).toBeVisible();

    await userEvent.click(within(toReview).getByRole('link', { name: 'Laisser un avis' }));
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Ton avis sur Douceurs Créoles' }),
    ).toBeVisible();
    await userEvent.click(within(screen.getByRole('main')).getByRole('link', { name: 'Mes avis' }));
    expect(router.state.location.pathname).toBe(PATH);
  });

  it('un avis écrit : note, commentaire, réponse et lien vers la fiche', async () => {
    const { review, name, provider } = writtenReview();
    Object.assign(review, {
      subRatings: { quality: 5, punctuality: 3, value: 4 },
      providerReply: 'Merci pour votre confiance !',
      providerRepliedAt: review.createdAt,
    });
    renderRoute(PATH, { as: review.authorId });

    const [article] = await screen.findAllByRole('article', { name });
    expect(within(article!).getByText(review.comment!)).toBeVisible();
    expect(within(article!).getByRole('img', { name: /^Note : / })).toBeVisible();
    expect(within(article!).getByText(/^Ponctualité/)).toHaveTextContent('Ponctualité : 3/5');
    expect(within(article!).getByText(`Réponse de ${provider.displayName}`)).toBeVisible();
    expect(within(article!).getByText(/Merci pour votre confiance/)).toBeVisible();
    expect(within(article!).getByRole('link', { name: provider.displayName })).toHaveAttribute(
      'href',
      `/prestataires/${provider.slug}`,
    );
    expect(within(article!).queryByText('Masqué par la modération')).toBeNull();
  });

  it('prévient quand un avis est masqué par la modération', async () => {
    const { review } = writtenReview();
    review.status = 'hidden';
    renderRoute(PATH, { as: review.authorId });
    expect(await screen.findByText('Masqué par la modération')).toBeVisible();
  });

  it('sans prestation terminée : explication et lien vers les réservations', async () => {
    mockDb.data.bookings = mockDb.data.bookings.filter((b) => b.clientId !== CLIENT);
    renderRoute(PATH, { as: CLIENT });
    expect(await screen.findByRole('heading', { name: 'Pas encore d’avis' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Voir mes réservations' })).toHaveAttribute(
      'href',
      '/espace/reservations',
    );
  });

  it('erreur de chargement', async () => {
    server.use(http.get('*/api/bookings', () => HttpResponse.json({}, { status: 500 })));
    renderRoute(PATH, { as: CLIENT });
    expect(await screen.findByRole('alert')).toHaveTextContent('Impossible de charger tes avis.');
  });
});
