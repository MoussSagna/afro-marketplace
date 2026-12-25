import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { mockDb } from '@afro/common/mocks';
import { expect, it } from 'vitest';
import { renderRoute } from '@/test/renderRoute';

const form = () => screen.findByRole('form', { name: 'Préférences de notification' });

it('client : le rappel du lundi se coupe, par e-mail seulement', async () => {
  renderRoute('/espace/compte?rubrique=notifications', { as: 'user-aissatou' });
  const settings = await form();
  const toggle = within(settings).getByRole('switch', { name: 'Rappel du lundi par e-mail' });
  expect(toggle).toBeChecked();
  expect(within(settings).queryByRole('switch', { name: 'Rappel du lundi par sms' })).toBeNull();
  await userEvent.click(toggle);
  await userEvent.click(
    within(settings).getByRole('button', { name: 'Enregistrer les préférences' }),
  );
  expect(await screen.findByText('Préférences enregistrées')).toBeVisible();
  const user = mockDb.data.users.find((u) => u.id === 'user-aissatou');
  expect(user?.notificationPrefs.checklist).toEqual({ email: false, push: false, sms: false });
});

it('prestataire : pas de rappel du lundi', async () => {
  renderRoute('/pro/compte?rubrique=notifications', { as: 'user-saveurs-de-dakar' });
  expect(within(await form()).queryByText('Rappel du lundi')).toBeNull();
});
