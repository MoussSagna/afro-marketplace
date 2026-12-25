import type { EventSummary } from '@afro/common';
import { mockDb } from '@afro/common/mocks';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { EventCard } from './EventCard';

const TODAY = '2027-03-10';
/** Intl sépare les milliers et le « € » par des espaces insécables : on les remplace pour comparer. */
const normalize = (text: string | null) => (text ?? '').replace(/[\u00a0\u202f]/g, ' ');

function renderCard(date: string, budget: EventSummary['budget'], onDelete: () => void = () => {}) {
  const event = { ...mockDb.data.events[0]!, id: 'evt-1', name: 'Mariage', date };
  const summary = {
    event,
    status: 'preparation',
    counts: { providers: 0, requested: 0, received: 0, retained: 0 },
    providerIds: [],
    budget,
    manualExpenses: 0,
  } as EventSummary;
  render(
    <MemoryRouter>
      <EventCard summary={summary} today={TODAY} onDelete={onDelete} />
    </MemoryRouter>,
  );
  return screen.getByTestId('event-card');
}

describe('EventCard : la barre de budget', () => {
  it('orange en cours de route : « Budget : 5 400 € / 15 000 € », 36 %', () => {
    const card = renderCard('2027-06-01', { total: 1_500_000, committed: 540_000 });
    expect(normalize(card.textContent)).toContain('Budget : 5 400 € / 15 000 €');
    expect(normalize(card.textContent)).toContain('36 %');
    const bar = within(card).getByRole('progressbar', { name: 'Budget engagé' });
    expect(bar).toHaveAttribute('aria-valuenow', '36');
    expect(bar).toHaveAttribute('data-tone', 'progress');
    expect(bar.firstElementChild).toHaveClass('bg-cta');
    expect(bar.firstElementChild).toHaveStyle({ width: '36%' });
  });

  it('verte à 100 %', () => {
    const card = renderCard('2027-06-01', { total: 1_000_000, committed: 1_000_000 });
    const bar = within(card).getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuenow', '100');
    expect(bar.firstElementChild).toHaveClass('bg-success');
  });

  it('rouge et « Dépassé » au-delà (la barre reste pleine)', () => {
    const card = renderCard(TODAY, { total: 1_000_000, committed: 1_200_000 });
    expect(normalize(card.textContent)).toContain('Dépassé · 120 %');
    const bar = within(card).getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuenow', '100');
    expect(normalize(bar.getAttribute('aria-valuetext'))).toBe('120 %, budget dépassé');
    expect(bar.firstElementChild).toHaveClass('bg-destructive');
  });

  it('sans budget : pas de barre, « Ajouter un budget » vers l’étape Budget', () => {
    const card = renderCard('2027-06-01', { total: null, committed: 0 });
    expect(within(card).queryByRole('progressbar')).toBeNull();
    expect(within(card).getByRole('link', { name: 'Ajouter un budget' })).toHaveAttribute(
      'href',
      '/evenements/evt-1/modifier?etape=4',
    );
  });

  it('passé : pastille « Passé », pas de barre, « Budget final » ou rien', () => {
    const card = renderCard('2027-01-01', { total: 200_000, committed: 15_000 });
    expect(card).toHaveTextContent('Passé');
    expect(within(card).queryByRole('progressbar')).toBeNull();
    expect(normalize(card.textContent)).toContain('Budget final : 150 €');
  });

  it('passé sans engagement : ni barre ni budget final ni « Ajouter un budget »', () => {
    const card = renderCard('2027-01-01', { total: null, committed: 0 });
    expect(card).not.toHaveTextContent('Budget');
  });
});

describe('EventCard : contenu et menu', () => {
  it('période, date avec « dans N jours », lien étiré sur le titre', () => {
    const card = renderCard('2027-03-13', { total: null, committed: 0 });
    expect(card).toHaveTextContent('À venir');
    expect(card).toHaveTextContent('Sam. 13 mars 2027 · dans 3 jours');
    expect(within(card).getByRole('link', { name: 'Mariage' })).toHaveAttribute(
      'href',
      '/evenements/evt-1',
    );
    // Le ⋮ est un bouton à côté du lien, jamais dedans.
    const options = within(card).getByRole('button', { name: "Options de l'événement" });
    expect(options.closest('a')).toBeNull();
  });

  it('⋮ : Modifier et Supprimer (pas de Dupliquer)', async () => {
    const onDelete = vi.fn();
    const card = renderCard(TODAY, { total: null, committed: 0 }, onDelete);
    expect(card).toHaveTextContent('En cours');
    await userEvent.click(within(card).getByRole('button', { name: "Options de l'événement" }));
    expect(screen.getAllByRole('menuitem').map((item) => item.textContent)).toEqual([
      'Modifier',
      'Supprimer',
    ]);
    expect(screen.getByRole('menuitem', { name: 'Modifier' })).toHaveAttribute(
      'href',
      '/evenements/evt-1/modifier',
    );
    await userEvent.click(screen.getByRole('menuitem', { name: 'Supprimer' }));
    expect(onDelete).toHaveBeenCalledOnce();
  });
});
