import { ApiError } from '@afro/common';
import { render, screen, waitFor } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { useForm } from 'react-hook-form';
import { describe, expect, it, vi } from 'vitest';
import { FormDialog } from './FormDialog';
import { Button } from './ui/button';

function Harness({ onSubmit }: { onSubmit(values: { reason: string }): Promise<unknown> }) {
  const form = useForm({ defaultValues: { reason: '' } });
  return (
    <FormDialog
      form={form}
      trigger={<Button>Ouvrir</Button>}
      title="Décliner la demande"
      description="Le client verra ton motif."
      submitLabel="Confirmer"
      onSubmit={onSubmit}
      errorFallback="L’envoi a échoué."
    >
      <label>
        Motif
        <input {...form.register('reason')} />
      </label>
    </FormDialog>
  );
}

describe('FormDialog', () => {
  it('envoie les valeurs puis se ferme', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<Harness onSubmit={onSubmit} />);
    await userEvent.click(screen.getByRole('button', { name: 'Ouvrir' }));
    expect(screen.getByRole('dialog', { name: 'Décliner la demande' })).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText('Motif'), 'Pas dispo');
    await userEvent.click(screen.getByRole('button', { name: 'Confirmer' }));
    expect(onSubmit).toHaveBeenCalledWith({ reason: 'Pas dispo' });
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('reste ouverte et montre le message du serveur en cas d’échec', async () => {
    render(<Harness onSubmit={() => Promise.reject(new ApiError(409, 'Déjà déclinée.'))} />);
    await userEvent.click(screen.getByRole('button', { name: 'Ouvrir' }));
    await userEvent.click(screen.getByRole('button', { name: 'Confirmer' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Déjà déclinée.');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('montre le message de repli si l’erreur ne vient pas de l’API', async () => {
    render(<Harness onSubmit={() => Promise.reject(new Error('réseau'))} />);
    await userEvent.click(screen.getByRole('button', { name: 'Ouvrir' }));
    await userEvent.click(screen.getByRole('button', { name: 'Confirmer' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('L’envoi a échoué.');
  });
});
