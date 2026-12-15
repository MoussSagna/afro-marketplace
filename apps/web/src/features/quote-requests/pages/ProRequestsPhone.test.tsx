import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { simulatePhoneViewport } from '@/test/phoneViewport';
import { renderRoute } from '@/test/renderRoute';

simulatePhoneViewport();

describe('Demandes reçues sur téléphone', () => {
  it('garde les cartes en attendant la version téléphone', async () => {
    renderRoute('/pro/demandes', { as: 'user-saveurs-de-dakar' });
    const panel = await screen.findByRole('tabpanel');
    expect(within(panel).queryByRole('table')).not.toBeInTheDocument();
    expect(within(panel).getAllByRole('article').length).toBeGreaterThan(0);
  });
});
