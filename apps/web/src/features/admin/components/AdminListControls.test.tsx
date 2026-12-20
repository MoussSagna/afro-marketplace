import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AdminPagination, AdminSearchField, AdminSelect } from './AdminListControls';

describe('AdminSearchField', () => {
  it('relie le libellé au champ et transmet la saisie', async () => {
    const onChange = vi.fn();
    render(
      <AdminSearchField
        label="Rechercher un compte"
        value=""
        onChange={onChange}
        placeholder="Nom"
      />,
    );
    await userEvent.type(screen.getByRole('searchbox', { name: 'Rechercher un compte' }), 'a');
    expect(onChange).toHaveBeenCalledWith('a');
  });
});

describe('AdminSelect', () => {
  it('transmet la valeur choisie', async () => {
    const onChange = vi.fn();
    render(
      <AdminSelect label="Trier" value="recent" onChange={onChange}>
        <option value="recent">Plus récents</option>
        <option value="name">Nom</option>
      </AdminSelect>,
    );
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Trier' }), 'name');
    expect(onChange).toHaveBeenCalledWith('name');
  });
});

describe('AdminPagination', () => {
  it('ne s’affiche pas pour une seule page', () => {
    const { container } = render(<AdminPagination page={1} pageCount={1} onPageChange={vi.fn()} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('passe d’une page à l’autre et bloque aux extrémités', async () => {
    const onPageChange = vi.fn();
    const { rerender } = render(
      <AdminPagination page={1} pageCount={3} onPageChange={onPageChange} />,
    );
    expect(screen.getByText('Page 1 sur 3')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Précédent' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Suivant' }));
    expect(onPageChange).toHaveBeenCalledWith(2);

    rerender(<AdminPagination page={3} pageCount={3} onPageChange={onPageChange} />);
    expect(screen.getByRole('button', { name: 'Suivant' })).toBeDisabled();
  });
});
