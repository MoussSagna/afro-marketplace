import { addDays, toIsoDate } from '@afro/common';
import { mockDb } from '@afro/common/mocks';
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderRoute } from '@/test/renderRoute';

/** Une date libre pour ce prestataire, entre 40 et 100 jours. */
function freeDateFor(slug: string) {
  const provider = mockDb.data.providers.find((p) => p.slug === slug)!;
  const taken = new Set(
    mockDb.data.unavailabilities.filter((u) => u.providerId === provider.id).map((u) => u.date),
  );
  for (let offset = 40; offset < 100; offset++) {
    const date = addDays(toIsoDate(new Date()), offset);
    if (!taken.has(date)) return date;
  }
  throw new Error('Aucune date libre');
}

const URL = '/prestataires/chez-tantie-adjoua/demande';

describe('Demande de devis (C1)', () => {
  it('envoie d’abord un visiteur vers la connexion, avec retour au formulaire', async () => {
    const { router } = renderRoute(URL);
    await waitFor(() => expect(router.state.location.pathname).toBe('/connexion'));
    expect(router.state.location.search).toBe(`?retour=${encodeURIComponent(URL)}`);
  });

  /** Aïssatou a des événements à venir : « Sans événement » fait apparaître les champs d'avant. */
  async function withoutEvent() {
    await userEvent.click(await screen.findByRole('radio', { name: /Sans événement/ }));
  }

  it('formulaire vide : affiche une erreur sous chaque champ obligatoire', async () => {
    renderRoute(URL, { as: 'user-aissatou' });
    await withoutEvent();
    await userEvent.click(await screen.findByRole('button', { name: 'Envoyer ma demande' }));

    expect(await screen.findByText('Choisis le type d’événement')).toBeInTheDocument();
    expect(screen.getByText('Choisis la date de l’événement')).toBeInTheDocument();
    expect(screen.getByText('Indique la ville de l’événement')).toBeInTheDocument();
    expect(screen.getByText('Code postal à 5 chiffres')).toBeInTheDocument();
    expect(screen.getByText(/20 caractères minimum/)).toBeInTheDocument();
    // Le champ en erreur est signalé aux lecteurs d'écran.
    expect(screen.getByLabelText('Ville')).toHaveAttribute('aria-invalid', 'true');
  });

  it('formulaire rempli : envoie la demande et ouvre la conversation', async () => {
    const { router } = renderRoute(URL, { as: 'user-aissatou' });
    const user = userEvent.setup();
    await withoutEvent();

    await user.selectOptions(await screen.findByLabelText('Type d’événement'), 'birthday');
    fireEvent.change(screen.getByLabelText('Date'), {
      target: { value: freeDateFor('chez-tantie-adjoua') },
    });
    await user.type(screen.getByLabelText('Ville'), 'Créteil');
    await user.type(screen.getByLabelText('Code postal'), '94000');
    await user.type(screen.getByLabelText('Nombre d’invités (facultatif)'), '60');
    await user.type(
      screen.getByLabelText('Ton message'),
      'Bonjour, je fête mes 40 ans. Appelez-moi au 06 12 34 56 78 !',
    );
    await user.click(screen.getByRole('button', { name: 'Envoyer ma demande' }));

    await waitFor(() =>
      expect(router.state.location.pathname).toMatch(/^\/espace\/messages\/conv-/),
    );
    expect(await screen.findByText(/Ta demande est envoyée/)).toBeInTheDocument();
    // Règle n° 7 : le numéro n'apparaît pas dans la conversation.
    const thread = await screen.findByRole('region', { name: /Conversation avec/ });
    expect(await within(thread).findByText(/\[coordonnées masquées\]/)).toBeInTheDocument();
    expect(within(thread).queryByText(/06 12 34 56 78/)).not.toBeInTheDocument();
    expect(
      within(thread).getByText(/Coordonnées masquées : elles seront visibles/),
    ).toBeInTheDocument();
  });

  it('V2-1a : un prestataire qui ouvre une demande de devis part sur son tableau de bord', async () => {
    const { router } = renderRoute('/prestataires/saveurs-de-dakar/demande', {
      as: 'user-saveurs-de-dakar',
    });
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Tableau de bord' }),
    ).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/pro');
  });

  describe('depuis un événement (20/12/2026)', () => {
    const WEDDING = 'evt-mariage-aissatou';

    it('reprend l’événement de l’adresse : rien à ressaisir, message prérempli, envoi', async () => {
      const { router } = renderRoute(
        `/prestataires/wax-and-wedding-deco/demande?evenement=${WEDDING}`,
        {
          as: 'user-aissatou',
        },
      );
      const summary = await screen.findByTestId('event-summary');
      expect(summary).toHaveTextContent('Mariage de Aïssatou');
      expect(summary).toHaveTextContent('Paris (75011)');
      expect(summary).toHaveTextContent('150 invités prévus');
      expect(summary).toHaveTextContent('Budget 10 000 – 20 000 €');
      expect(screen.getByRole('heading', { name: 'Ton événement' })).toBeInTheDocument();
      // Pas de choix d'événement ni de champs à remplir.
      expect(screen.queryByRole('radio', { name: /Sans événement/ })).not.toBeInTheDocument();
      expect(screen.queryByLabelText('Ville')).not.toBeInTheDocument();
      expect(screen.getByText(/pas ton budget exact \(15\s000\s€\)/)).toBeInTheDocument();
      expect(await screen.findByText(/Wax & Wedding Déco est disponible le/)).toBeInTheDocument();

      const message = screen.getByLabelText<HTMLTextAreaElement>('Ton message');
      await waitFor(() => expect(message.value).toContain('Bonjour Wax & Wedding Déco,'));
      // La formule choisie entre dans le message (tant qu'il n'est pas réécrit).
      await userEvent.click(screen.getByRole('radio', { name: /Arche fleurie wax/ }));
      expect(message.value).toMatch(/Votre formule «\s?Arche fleurie wax\s?» nous intéresse\./);

      await userEvent.click(screen.getByRole('button', { name: 'Envoyer ma demande' }));
      await waitFor(() =>
        expect(router.state.location.pathname).toMatch(/^\/espace\/messages\/conv-/),
      );
      const request = mockDb.data.quoteRequests.at(-1)!;
      expect(request).toMatchObject({
        eventCity: 'Paris',
        eventPostalCode: '75011',
        guestCount: 150,
      });
      const link = mockDb.data.eventProviders.find(
        (l) => l.eventId === WEDDING && l.quoteRequestId === request.id,
      );
      expect(link).toBeDefined();
    });

    it('une demande déjà en cours pour cet événement : prévenu, envoi impossible', async () => {
      renderRoute(`/prestataires/saveurs-de-dakar/demande?evenement=${WEDDING}`, {
        as: 'user-aissatou',
      });
      expect(
        await screen.findByText(/déjà une demande en cours auprès de Saveurs de Dakar/),
      ).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Voir la demande' })).toHaveAttribute(
        'href',
        expect.stringMatching(/^\/espace\/demandes\//),
      );
      expect(screen.getByRole('button', { name: 'Envoyer ma demande' })).toBeDisabled();
    });

    it('sans événement dans l’adresse : choisir parmi les événements à venir, le plus proche d’abord', async () => {
      renderRoute(URL, { as: 'user-aissatou' });
      const choices = await screen.findAllByRole('radio', {
        name: /Mariage de Aïssatou|Anniversaire 30 ans|Sans événement/,
      });
      expect(choices.map((c) => c.textContent)).toEqual([
        expect.stringContaining('Mariage de Aïssatou'),
        expect.stringContaining('Anniversaire 30 ans'),
        expect.stringContaining('Sans événement'),
      ]);
      // Événements passés ou du jour : pas proposés.
      expect(
        screen.queryByRole('radio', { name: /Les 60 ans de maman|Soirée entre amies/ }),
      ).not.toBeInTheDocument();
      expect(choices[0]).toHaveAttribute('aria-checked', 'true');
      expect(await screen.findByTestId('event-summary')).toHaveTextContent('Mariage de Aïssatou');

      await userEvent.click(choices[1]!);
      await waitFor(() =>
        expect(screen.getByTestId('event-summary')).toHaveTextContent('Anniversaire 30 ans'),
      );
      expect(screen.getByLabelText<HTMLTextAreaElement>('Ton message').value).toMatch(
        /«\s?Anniversaire 30 ans\s?»/,
      );
    });

    it('« Ajuster pour ce prestataire » : invités et budget pour cette demande seulement', async () => {
      const user = userEvent.setup();
      const { router } = renderRoute(
        `/prestataires/wax-and-wedding-deco/demande?evenement=${WEDDING}`,
        { as: 'user-aissatou' },
      );
      await user.click(await screen.findByRole('button', { name: 'Ajuster pour ce prestataire' }));
      const dialog = await screen.findByRole('dialog', { name: 'Ajuster pour ce prestataire' });
      const guests = within(dialog).getByLabelText('Invités concernés');
      expect(guests).toHaveValue('150');
      await user.clear(guests);
      await user.type(guests, '60');
      await user.type(within(dialog).getByLabelText('Budget min (€)'), '900');
      await user.type(within(dialog).getByLabelText('Budget max (€)'), '500');
      await user.click(within(dialog).getByRole('button', { name: 'Valider' }));
      expect(within(dialog).getByRole('alert')).toHaveTextContent(
        'Le budget maximum doit être supérieur au minimum',
      );
      await user.clear(within(dialog).getByLabelText('Budget min (€)'));
      await user.type(within(dialog).getByLabelText('Budget min (€)'), '400');
      await user.click(within(dialog).getByRole('button', { name: 'Valider' }));

      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
      expect(screen.getByTestId('request-adjustment')).toHaveTextContent(
        /Pour cette demande : 60 invités · budget 400\s€ – 500\s€/,
      );
      // L'événement, lui, ne change pas.
      expect(screen.getByTestId('event-summary')).toHaveTextContent('150 invités prévus');

      await user.click(screen.getByRole('button', { name: 'Envoyer ma demande' }));
      await waitFor(() =>
        expect(router.state.location.pathname).toMatch(/^\/espace\/messages\/conv-/),
      );
      expect(mockDb.data.quoteRequests.at(-1)).toMatchObject({
        guestCount: 60,
        budgetMin: 40_000,
        budgetMax: 50_000,
      });
      expect(mockDb.data.events.find((e) => e.id === WEDDING)?.guestCount).toBe(150);
    });

    it('une idée de précision s’ajoute au message, avant la phrase de fin', async () => {
      const user = userEvent.setup();
      renderRoute(`/prestataires/wax-and-wedding-deco/demande?evenement=${WEDDING}`, {
        as: 'user-aissatou',
      });
      const message = await screen.findByLabelText<HTMLTextAreaElement>('Ton message');
      await waitFor(() => expect(message.value).toContain('Bonjour'));
      await user.click(screen.getByRole('button', { name: 'Horaires' }));
      expect(message.value).toMatch(
        /Horaires : \n\nPourriez-vous nous envoyer un devis \? Merci !$/,
      );
      await waitFor(() => expect(message).toHaveFocus());
      await user.keyboard('18 h – 2 h');
      expect(message.value).toContain('Horaires : 18 h – 2 h');
      // Déjà ajoutée : elle n'est plus proposée.
      expect(screen.queryByRole('button', { name: 'Horaires' })).not.toBeInTheDocument();
    });
  });
});
