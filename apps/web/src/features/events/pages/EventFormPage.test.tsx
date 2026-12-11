import { addDays } from '@afro/common';
import { mockDb } from '@afro/common/mocks';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderRoute } from '@/test/renderRoute';
import { eventSearchUrl } from '../lib/eventSearch';

/*
 * Le parcours « Créer un événement » en 5 étapes + récapitulatif + succès (refonte Événements, PR 2),
 * sur ordinateur (jsdom : pas de téléphone simulé). Le téléphone : EventFormPhone.test.tsx.
 */

const WEDDING = '/evenements/evt-mariage-aissatou';
const today = () => mockDb.now().toISOString().slice(0, 10);
const groupId = (name: string) => mockDb.data.categories.find((c) => c.name === name)!.id;
const next = () => userEvent.click(screen.getByRole('button', { name: /^Continuer/ }));
const heading = (name: string | RegExp) => screen.findByRole('heading', { level: 2, name });

beforeEach(() => sessionStorage.clear());

describe('Créer un événement : le parcours', () => {
  it('5 étapes, récapitulatif, création, puis « Ton événement est prêt »', async () => {
    const { router } = renderRoute('/evenements/nouveau', { as: 'user-aissatou' });

    // 1. Type : obligatoire ; la colonne des étapes montre où on en est.
    await heading('Quel type d’événement organises-tu ?');
    const steps = () => screen.getByRole('navigation', { name: 'Étapes' });
    expect(within(steps()).getByRole('button', { name: /Type/ })).toHaveAttribute(
      'aria-current',
      'step',
    );
    expect(screen.getByRole('button', { name: /^Continuer/ })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    await next();
    expect(await screen.findByText('Choisis un type d’événement')).toBeVisible();
    await userEvent.click(screen.getByRole('radio', { name: /Anniversaire/ }));
    expect(screen.getByRole('radio', { name: /Anniversaire/ })).toBeChecked();
    await next();

    // 2. Date et lieu : nom pré-rempli selon le type ; la réponse de l'étape 1 apparaît à gauche.
    await heading('Quand et où ?');
    expect(within(steps()).getByRole('button', { name: /^Type\s?\(faite\)/ })).toHaveTextContent(
      'Anniversaire',
    );
    const name = screen.getByLabelText('Nom de l’événement');
    expect(name).toHaveValue('Mon anniversaire');
    await next();
    expect(screen.getByText('Choisis la date de l’événement')).toBeVisible();
    await userEvent.clear(name);
    await userEvent.type(name, 'Anniversaire de Moussa');
    await userEvent.type(screen.getByLabelText('Date'), addDays(today(), 60));
    await userEvent.type(screen.getByLabelText('Ville'), 'Montreuil');
    await userEvent.type(screen.getByLabelText('Code postal'), '93100');
    await next();

    // 3. Invités : raccourcis, − / + par 10, saisie au clavier.
    await heading('Combien d’invités ?');
    const guests = screen.getByLabelText('Nombre d’invités');
    await userEvent.click(screen.getByRole('button', { name: '50' }));
    expect(guests).toHaveValue(50);
    await userEvent.click(screen.getByRole('button', { name: 'Plus 10 invités' }));
    expect(guests).toHaveValue(60);
    await userEvent.click(screen.getByRole('button', { name: '300 et +' }));
    await userEvent.clear(guests);
    await userEvent.type(guests, '90');
    expect(screen.getByRole('button', { name: '300 et +' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    await next();

    // 4. Budget : montant précis, prix par invité, fourchette vue par les prestataires.
    await heading('Quel budget prévois-tu ?');
    expect(screen.getByRole('checkbox', { name: 'Je ne sais pas encore' })).toBeChecked();
    await userEvent.type(screen.getByLabelText(/Montant précis/), '4500');
    expect(screen.getByText(/soit environ/)).toHaveTextContent('soit environ 50 € par invité');
    expect(screen.getByText(/Fourchette vue par les prestataires/)).toHaveTextContent(
      '3 000 – 5 000 €',
    );
    expect(screen.getByRole('checkbox', { name: 'Je ne sais pas encore' })).not.toBeChecked();
    await next();

    // 5. Prestations : pré-cochées pour un anniversaire, badge « Suggéré » ; au moins une.
    await heading('De quelles prestations as-tu besoin ?');
    const food = await screen.findByRole('checkbox', { name: /Traiteur & boissons/ });
    expect(food).toBeChecked();
    expect(screen.getByRole('checkbox', { name: /Musique & animation/ })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: /Déco & location/ })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: /Photo & vidéo/ })).not.toBeChecked();
    expect(screen.getAllByText('Suggéré')).toHaveLength(3);
    for (const label of [/Traiteur & boissons/, /Musique & animation/, /Déco & location/]) {
      await userEvent.click(screen.getByRole('checkbox', { name: label }));
    }
    await next();
    expect(screen.getByText('Choisis au moins une prestation')).toBeVisible();
    await userEvent.click(screen.getByRole('checkbox', { name: /Traiteur & boissons/ }));
    await userEvent.click(screen.getByRole('checkbox', { name: /Photo & vidéo/ }));
    await next();

    // Récapitulatif : « Modifier » ramène à l'étape, « Continuer » revient au récapitulatif.
    await heading('Tout est bon ?');
    const recap = screen.getByRole('list', { name: 'Récapitulatif' });
    expect(recap).toHaveTextContent('90 invités');
    expect(recap).toHaveTextContent('4 500 €');
    expect(recap).toHaveTextContent('Prestations (2)');
    await userEvent.click(within(recap).getByRole('button', { name: 'Modifier : Invités' }));
    await heading('Combien d’invités ?');
    await userEvent.click(screen.getByRole('button', { name: '100' }));
    await next();
    await heading('Tout est bon ?');
    expect(screen.getByRole('list', { name: 'Récapitulatif' })).toHaveTextContent('100 invités');

    await userEvent.click(screen.getByRole('button', { name: 'Créer mon événement' }));
    const created = await waitFor(() => {
      const event = mockDb.data.events.find((e) => e.name === 'Anniversaire de Moussa');
      expect(event).toBeDefined();
      return event!;
    });
    expect(created).toMatchObject({
      type: 'birthday',
      city: 'Montreuil',
      postalCode: '93100',
      guestCount: 100,
      budgetAmount: 450_000,
      budget: '3000_5000',
    });
    expect(new Set(created.desiredGroups)).toEqual(
      new Set([groupId('Traiteur & boissons'), groupId('Photo & vidéo')]),
    );

    // Succès : chaque prestation mène à la recherche « pour cet événement » (famille, ville, date).
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Ton événement est prêt !' }),
    ).toBeVisible();
    expect(router.state.location.search).toBe(`?cree=${created.id}`);
    expect(screen.getByRole('link', { name: /Photo & vidéo/ })).toHaveAttribute(
      'href',
      eventSearchUrl(created, 'photo-video'),
    );
    await userEvent.click(screen.getByRole('link', { name: 'Voir mon événement' }));
    await waitFor(() => expect(router.state.location.pathname).toBe(`/evenements/${created.id}`));
  });

  it('« Passer » le budget : pas de montant, fourchette « À définir »', async () => {
    renderRoute('/evenements/nouveau', { as: 'user-aissatou' });
    await userEvent.click(await screen.findByRole('radio', { name: /Soirée/ }));
    await next();
    await userEvent.type(await screen.findByLabelText('Date'), addDays(today(), 30));
    await userEvent.type(screen.getByLabelText('Ville'), 'Paris');
    await userEvent.type(screen.getByLabelText('Code postal'), '75011');
    await next();
    await userEvent.click(await screen.findByRole('button', { name: '30' }));
    await next();
    // « À définir » au départ : le bloc garde sa couleur normale (grisé, il semblait désactivé).
    const [amount] = await screen.findAllByText('À définir');
    expect(amount!.parentElement!.className).not.toMatch(/opacity/);
    await userEvent.type(await screen.findByLabelText(/Montant précis/), '2000');
    await userEvent.click(screen.getByRole('button', { name: 'Passer' }));
    await heading('De quelles prestations as-tu besoin ?');
    await next();
    await heading('Tout est bon ?');
    expect(screen.getByRole('list', { name: 'Récapitulatif' })).toHaveTextContent(
      'Pas encore défini',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Créer mon événement' }));
    await screen.findByRole('heading', { level: 1, name: 'Ton événement est prêt !' });
    expect(mockDb.data.events.find((e) => e.name === 'Ma soirée')).toMatchObject({
      budgetAmount: null,
      budget: 'undecided',
    });
  });

  it('la ville se choisit parmi les communes de France ; le code postal se remplit s’il est unique', async () => {
    renderRoute('/evenements/nouveau', { as: 'user-aissatou' });
    await heading('Quel type d’événement organises-tu ?');
    await userEvent.click(screen.getByRole('radio', { name: /Anniversaire/ }));
    await next();
    await heading('Quand et où ?');
    const city = screen.getByLabelText('Ville');
    const postalCode = screen.getByLabelText('Code postal');

    await userEvent.type(city, 'bobi');
    await userEvent.click(await screen.findByRole('option', { name: /Bobigny/ }));
    expect(city).toHaveValue('Bobigny');
    expect(postalCode).toHaveValue('93000');

    // Paris a plusieurs codes postaux : on ne choisit pas à la place de l'utilisateur.
    await userEvent.clear(postalCode);
    await userEvent.clear(city);
    await userEvent.type(city, 'Paris');
    await userEvent.click(await screen.findByRole('option', { name: /Paris/ }));
    expect(city).toHaveValue('Paris');
    expect(postalCode).toHaveValue('');
  });

  it('date passée refusée', async () => {
    renderRoute('/evenements/nouveau?etape=1', { as: 'user-aissatou' });
    await userEvent.click(await screen.findByRole('radio', { name: /Mariage/ }));
    await next();
    await userEvent.type(await screen.findByLabelText('Date'), addDays(today(), -3));
    await next();
    expect(await screen.findByText('Choisis une date à venir')).toBeVisible();
  });

  it('une étape demandée dans l’adresse ne saute pas une étape incomplète', async () => {
    const { router } = renderRoute('/evenements/nouveau?etape=4', { as: 'user-aissatou' });
    await heading('Quel type d’événement organises-tu ?');
    await waitFor(() => expect(router.state.location.search).toBe('?etape=1'));
  });
});

describe('Le retour après l’enregistrement ne rouvre pas le parcours', () => {
  it('« Voir mon événement » remplace l’écran de succès : le retour mène à « Mes événements »', async () => {
    const { router } = renderRoute('/evenements', { as: 'user-aissatou' });
    await screen.findByRole('heading', { level: 1, name: 'Mes événements' });
    await router.navigate('/evenements/nouveau?cree=evt-mariage-aissatou');
    await userEvent.click(await screen.findByRole('link', { name: 'Voir mon événement' }));
    await waitFor(() => expect(router.state.location.pathname).toBe(WEDDING));

    await router.navigate(-1);
    await waitFor(() => expect(router.state.location.pathname).toBe('/evenements'));
    expect(router.state.location.search).toBe('');
  });

  it('« Modifier » depuis « Mon événement », Enregistrer : on y revient, le retour mène à la liste', async () => {
    const { router } = renderRoute('/evenements', { as: 'user-aissatou' });
    await screen.findByRole('heading', { level: 1, name: 'Mes événements' });
    await router.navigate(WEDDING);
    await userEvent.click(await screen.findByRole('link', { name: 'Modifier' }));
    // Les étapes ne s'empilent pas dans l'historique.
    await userEvent.click(
      within(await screen.findByRole('navigation', { name: 'Étapes' })).getByRole('button', {
        name: 'Récapitulatif',
      }),
    );
    await userEvent.click(
      await screen.findByRole('button', { name: 'Enregistrer les modifications' }),
    );
    await waitFor(() => expect(router.state.location.pathname).toBe(WEDDING));
    // Pas de « Abandonner les modifications ? » : l'événement est enregistré.
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await router.navigate(-1);
    await waitFor(() => expect(router.state.location.pathname).toBe('/evenements'));
  });

  it('« Modifier » depuis la liste (menu ⋮) : le détail remplace le formulaire', async () => {
    const { router } = renderRoute('/evenements', { as: 'user-aissatou' });
    await screen.findByRole('heading', { level: 1, name: 'Mes événements' });
    await router.navigate(`${WEDDING}/modifier?etape=6`);
    await userEvent.click(
      await screen.findByRole('button', { name: 'Enregistrer les modifications' }),
    );
    await waitFor(() => expect(router.state.location.pathname).toBe(WEDDING));
    await router.navigate(-1);
    await waitFor(() => expect(router.state.location.pathname).toBe('/evenements'));
  });
});

describe('Quitter une création pas terminée', () => {
  it('un lien du site ou le bouton « retour » demande confirmation ; changer d’étape non', async () => {
    const { router } = renderRoute('/evenements/nouveau', { as: 'user-aissatou' });
    await userEvent.click(await screen.findByRole('radio', { name: /Mariage/ }));
    await next();
    await heading('Quand et où ?');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Un lien de la navbar (ou « retour ») : la navigation est retenue.
    await router.navigate('/favoris');
    const dialog = await screen.findByRole('dialog', { name: 'Quitter la création ?' });
    expect(dialog).toHaveTextContent('tes réponses seront perdues');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Annuler' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(router.state.location.pathname).toBe('/evenements/nouveau');
    expect(screen.getByLabelText('Nom de l’événement')).toHaveValue('Mon mariage');

    await router.navigate('/favoris');
    await userEvent.click(
      within(await screen.findByRole('dialog')).getByRole('button', { name: 'Quitter' }),
    );
    await waitFor(() => expect(router.state.location.pathname).toBe('/favoris'));
    expect(sessionStorage.getItem('wenzee:event-draft')).toBeNull();
  });

  it('rien de saisi : on part sans question', async () => {
    const { router } = renderRoute('/evenements/nouveau', { as: 'user-aissatou' });
    await heading('Quel type d’événement organises-tu ?');
    await router.navigate('/favoris');
    await waitFor(() => expect(router.state.location.pathname).toBe('/favoris'));
  });

  it('fermer l’onglet pendant la création : l’avertissement du navigateur', async () => {
    renderRoute('/evenements/nouveau', { as: 'user-aissatou' });
    await userEvent.click(await screen.findByRole('radio', { name: /Mariage/ }));
    const event = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  });
});

describe('Modifier un événement : le même parcours', () => {
  it('pré-rempli ; on va directement au récapitulatif, description comprise', async () => {
    const { router } = renderRoute(`${WEDDING}/modifier`, { as: 'user-aissatou' });
    await heading('Quel type d’événement organises-tu ?');
    expect(screen.getByRole('radio', { name: /Mariage/ })).toBeChecked();

    // Toutes les étapes sont faites : la colonne de gauche ouvre le récapitulatif.
    await userEvent.click(
      within(screen.getByRole('navigation', { name: 'Étapes' })).getByRole('button', {
        name: 'Récapitulatif',
      }),
    );
    await heading('Tout est bon ?');
    expect(screen.getByRole('list', { name: 'Récapitulatif' })).toHaveTextContent('15 000 €');
    await userEvent.click(screen.getByRole('button', { name: 'Modifier : Budget' }));
    const amount = await screen.findByLabelText(/Montant précis/);
    expect(amount).toHaveValue('15000');
    await userEvent.clear(amount);
    await userEvent.type(amount, '25000');
    await next();
    await heading('Tout est bon ?');
    await userEvent.type(screen.getByLabelText('Description (facultative)'), ' Tenue blanche.');
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer les modifications' }));

    await waitFor(() => expect(router.state.location.pathname).toBe(WEDDING));
    expect(await screen.findByText('Modifications enregistrées')).toBeVisible();
    const saved = mockDb.data.events.find((e) => e.id === 'evt-mariage-aissatou')!;
    expect(saved).toMatchObject({ budgetAmount: 2_500_000, budget: 'over_20000' });
    expect(saved.description).toMatch(/Tenue blanche\.$/);
    expect(saved.desiredGroups).toHaveLength(7);
  });

  it('un ancien événement sans montant garde sa fourchette si on ne touche pas au budget', async () => {
    renderRoute('/evenements/evt-anniversaire-30-ans/modifier?etape=6', { as: 'user-aissatou' });
    await heading('Tout est bon ?');
    expect(screen.getByRole('list', { name: 'Récapitulatif' })).toHaveTextContent(
      'Fourchette 3 000 – 5 000 €',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer les modifications' }));
    await screen.findByText('Modifications enregistrées');
    expect(mockDb.data.events.find((e) => e.id === 'evt-anniversaire-30-ans')).toMatchObject({
      budget: '3000_5000',
      budgetAmount: null,
    });
  });

  it('« Annuler les modifications » après un changement demande confirmation', async () => {
    const before = mockDb.data.events.find((e) => e.id === 'evt-mariage-aissatou')!.guestCount;
    const { router } = renderRoute(`${WEDDING}/modifier?etape=3`, { as: 'user-aissatou' });
    await heading('Combien d’invités ?');
    await userEvent.click(screen.getByRole('button', { name: 'Plus 10 invités' }));
    await userEvent.click(screen.getByRole('button', { name: 'Annuler les modifications' }));
    const dialog = await screen.findByRole('dialog', { name: 'Abandonner les modifications ?' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Quitter' }));
    await waitFor(() => expect(router.state.location.pathname).toBe(WEDDING));
    expect(mockDb.data.events.find((e) => e.id === 'evt-mariage-aissatou')!.guestCount).toBe(
      before,
    );
  });
});
