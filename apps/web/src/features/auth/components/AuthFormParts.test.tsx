import { ApiError } from '@afro/common';
import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { Mail } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { describe, expect, it } from 'vitest';
import { Form } from '@/components/ui/form';
import { ApiErrorAlert, AuthSubmitButton, AuthTextField, type AuthVariant } from './AuthFormParts';

function EmailForm({ variant }: { variant: AuthVariant }) {
  const form = useForm({ defaultValues: { email: '' } });
  return (
    <Form {...form}>
      <form>
        <AuthTextField
          control={form.control}
          name="email"
          label="Adresse e-mail"
          icon={Mail}
          variant={variant}
          type="email"
          placeholder="votre@email.com"
        />
      </form>
    </Form>
  );
}

describe('AuthTextField', () => {
  it('relie le libellé au champ et suit la saisie', async () => {
    render(<EmailForm variant="page" />);
    const input = screen.getByLabelText('Adresse e-mail');
    await userEvent.type(input, 'awa@exemple.fr');
    expect(input).toHaveValue('awa@exemple.fr');
    expect(screen.getByText('Adresse e-mail')).not.toHaveClass('sr-only');
  });

  it('dans la fenêtre de connexion : champ en pilule, libellé pour les lecteurs d’écran seulement', () => {
    render(<EmailForm variant="modal" />);
    expect(screen.getByText('Adresse e-mail')).toHaveClass('sr-only');
    expect(screen.getByLabelText('Adresse e-mail')).toHaveClass('rounded-full');
  });
});

describe('AuthSubmitButton', () => {
  it('affiche le texte d’attente et se désactive pendant l’appel', () => {
    const { rerender } = render(
      <AuthSubmitButton pending={false} pendingLabel="Connexion…">
        Se connecter
      </AuthSubmitButton>,
    );
    expect(screen.getByRole('button', { name: 'Se connecter' })).toBeEnabled();

    rerender(
      <AuthSubmitButton pending pendingLabel="Connexion…">
        Se connecter
      </AuthSubmitButton>,
    );
    expect(screen.getByRole('button', { name: 'Connexion…' })).toBeDisabled();
  });
});

describe('ApiErrorAlert', () => {
  it('ne montre rien sans erreur', () => {
    const { container } = render(<ApiErrorAlert error={null} fallback="Échec." />);
    expect(container).toBeEmptyDOMElement();
  });

  it('montre le message du serveur, sinon le message de repli', () => {
    const { rerender } = render(
      <ApiErrorAlert error={new ApiError(401, 'Mot de passe incorrect.')} fallback="Échec." />,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Mot de passe incorrect.');

    rerender(<ApiErrorAlert error={new Error('réseau')} fallback="Échec." />);
    expect(screen.getByRole('alert')).toHaveTextContent('Échec.');
  });
});
