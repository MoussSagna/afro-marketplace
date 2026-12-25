import { mockDb } from '@afro/common/mocks';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { addCaterersToCompare } from '@/test/caterersToCompare';
import { simulatePhoneViewport } from '@/test/phoneViewport';
import { renderRoute } from '@/test/renderRoute';

/** Le comparateur sur téléphone : deux devis à la fois. */
simulatePhoneViewport();

it('deux devis face à face, que l’on change ou que l’on échange', async () => {
  const user = userEvent.setup();
  mockDb.update((data) => addCaterersToCompare(data));
  renderRoute('/evenements/evt-mariage-aissatou/comparer/traiteurs', { as: 'user-aissatou' });
  const left = await screen.findByLabelText('Premier devis');
  const right = screen.getByLabelText('Deuxième devis');
  const shown = () =>
    within(screen.getByRole('region', { name: 'Prix total' }))
      .getAllByRole('heading', { level: 3 })
      .map((h) => h.textContent);
  expect(shown()).toEqual(['Chez Tantie Adjoua', 'Saveurs de Dakar']);

  await user.selectOptions(right, 'Naija Kitchen Events');
  expect(shown()).toEqual(['Chez Tantie Adjoua', 'Naija Kitchen Events']);
  // Choisir celui d'à côté échange les deux.
  await user.selectOptions(left, 'Naija Kitchen Events');
  expect(shown()).toEqual(['Naija Kitchen Events', 'Chez Tantie Adjoua']);
  expect(screen.getAllByRole('button', { name: /^Accepter/ })).toHaveLength(2);
});
