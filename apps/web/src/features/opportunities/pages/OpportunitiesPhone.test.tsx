import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { hasTabBar } from '@/components/layout/mobileTabs';
import { simulatePhoneViewport } from '@/test/phoneViewport';
import { renderRoute } from '@/test/renderRoute';

simulatePhoneViewport();

describe('Opportunités sur téléphone', () => {
  it('« Me proposer » ouvre le formulaire dans un panneau du bas', async () => {
    renderRoute('/pro/opportunites/need-buffet-anniversaire', { as: 'user-saveurs-de-dakar' });
    const open = await screen.findByRole('button', { name: 'Me proposer' });
    expect(screen.queryByRole('form')).toBeNull();
    await userEvent.click(open);
    const sheet = await screen.findByRole('dialog', { name: 'Me proposer' });
    expect(within(sheet).getByRole('form', { name: 'Me proposer' })).toBeVisible();
  });

  it('la barre d’onglets reste sur la liste, pas sur le détail (elle cacherait « Me proposer »)', () => {
    expect(hasTabBar('/pro/opportunites', 'provider')).toBe(true);
    expect(hasTabBar('/pro/opportunites/need-1', 'provider')).toBe(false);
  });
});
