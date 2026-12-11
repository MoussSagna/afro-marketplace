import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DemoCodeHint } from './DemoCodeHint';

describe('DemoCodeHint', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('donne le code de démo avec les données fictives', () => {
    vi.stubEnv('VITE_USE_MOCKS', 'true');
    render(<DemoCodeHint />);
    expect(screen.getByText(/aucun e-mail n’est envoyé/)).toHaveTextContent('123456');
  });

  it('ne dit rien sur Supabase : le vrai code arrive par e-mail', () => {
    vi.stubEnv('VITE_USE_MOCKS', 'false');
    const { container } = render(<DemoCodeHint />);
    expect(container).toBeEmptyDOMElement();
  });
});
