import { ringGeometry } from '@afro/common';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BudgetRing } from './BudgetRing';

/** Intl sépare les milliers et le « € » par des espaces insécables : on les remplace pour comparer. */
const normalize = (text: string | null) => (text ?? '').replace(/[\u00a0\u202f]/g, ' ');

describe('BudgetRing', () => {
  it('aria-label complet ; le texte du centre est caché aux lecteurs d’écran', () => {
    const { container } = render(
      <BudgetRing percent={75} level="ok" committed={1_120_000} total={1_500_000} />,
    );
    const ring = screen.getByRole('img');
    expect(normalize(ring.getAttribute('aria-label'))).toBe(
      'Budget engagé : 75 %, 11 200 € sur 15 000 €',
    );
    expect(normalize(container.querySelector('[aria-hidden="true"]:not(svg)')!.textContent)).toBe(
      '75 %engagé',
    );
    const progress = screen.getByTestId('budget-ring-progress');
    expect(progress).toHaveClass('stroke-success');
    expect(progress).toHaveAttribute('stroke-linecap', 'round');
    expect(progress).toHaveAttribute('transform', 'rotate(-90 80 80)');
    expect(Number(progress.getAttribute('stroke-dasharray'))).toBeCloseTo(
      ringGeometry(75, 160, 14).circumference,
    );
  });

  it('sans budget (percent null) : anneau vide et « — »', () => {
    render(<BudgetRing percent={null} level="ok" committed={0} total={null} />);
    const ring = screen.getByRole('img');
    expect(normalize(ring.getAttribute('aria-label'))).toBe(
      'Budget engagé : pas encore de budget total, 0 € engagé',
    );
    expect(ring).toHaveTextContent('—');
    expect(ring).not.toHaveTextContent('engagé');
    expect(screen.queryByTestId('budget-ring-progress')).toBeNull();
  });

  it('dépassement : couleur destructive, pourcentage en rouge, dit « budget dépassé »', () => {
    render(<BudgetRing percent={112} level="over" committed={560_000} total={500_000} />);
    const ring = screen.getByRole('img');
    expect(ring).toHaveAttribute('data-tone', 'over');
    expect(normalize(ring.getAttribute('aria-label'))).toBe(
      'Budget engagé : 112 %, 5 600 € sur 5 000 €, budget dépassé',
    );
    expect(screen.getByTestId('budget-ring-progress')).toHaveClass('stroke-destructive');
    expect(screen.getByText((_, el) => normalize(el?.textContent ?? null) === '112 %')).toHaveClass(
      'text-destructive',
    );
  });

  it('orange à l’approche du budget ; devis reçus hachurés à la suite, dits aux lecteurs d’écran', () => {
    const { container } = render(
      <BudgetRing percent={80} level="warning" committed={80} total={100} quoted={10_000} />,
    );
    expect(screen.getByTestId('budget-ring-progress')).toHaveClass('stroke-title-accent');
    // Le cercle est tourné, et son masque avec lui : tourné aussi, il décalerait les hachures d'un quart de tour.
    expect(screen.getByTestId('budget-ring-quoted')).toHaveAttribute('transform');
    expect(container.querySelector('mask circle')).not.toHaveAttribute('transform');
    expect(normalize(screen.getByRole('img').getAttribute('aria-label'))).toMatch(
      /, 100 € en devis reçus$/,
    );
  });

  it('taille et épaisseur réglables', () => {
    render(
      <BudgetRing percent={50} level="ok" committed={1} total={2} size={112} strokeWidth={13} />,
    );
    const progress = screen.getByTestId('budget-ring-progress');
    expect(progress).toHaveAttribute('stroke-width', '13');
    expect(progress).toHaveAttribute('r', String(ringGeometry(50, 112, 13).radius));
  });
});
