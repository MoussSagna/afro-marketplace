import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { usePhoneNavbarStore } from '@/stores/phoneNavbar';
import { MobileHeaderButton, MobilePageHeader } from './MobilePageHeader';

function scrollTo(y: number) {
  act(() => {
    Object.defineProperty(window, 'scrollY', { value: y, configurable: true });
    window.dispatchEvent(new Event('scroll'));
  });
}

afterEach(() => scrollTo(0));

describe('MobilePageHeader', () => {
  it('Retour appelle onBack ; libellé « Retour » par défaut, ou celui donné', async () => {
    const onBack = vi.fn();
    const { rerender } = render(
      <MobilePageHeader title="Ma page" showTitle={false} onBack={onBack} />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Retour' }));
    expect(onBack).toHaveBeenCalledOnce();
    rerender(
      <MobilePageHeader
        title="Ma page"
        showTitle={false}
        onBack={onBack}
        backLabel="Retour à mes événements"
      />,
    );
    expect(screen.getByRole('button', { name: 'Retour à mes événements' })).toBeInTheDocument();
  });

  it('rend les actions de droite (boutons ronds)', async () => {
    const onShare = vi.fn();
    render(
      <MobilePageHeader
        title="Ma page"
        showTitle={false}
        onBack={() => {}}
        actions={
          <MobileHeaderButton aria-label="Partager" onClick={onShare}>
            P
          </MobileHeaderButton>
        }
      />,
    );
    const share = screen.getByRole('button', { name: 'Partager' });
    expect(share).toHaveClass('size-11', 'rounded-full', 'active:scale-95');
    expect(share).toHaveAttribute('type', 'button');
    await userEvent.click(share);
    expect(onShare).toHaveBeenCalledOnce();
  });

  it('transparent en haut, plein après le seuil (40 px par défaut, réglable)', () => {
    const { rerender } = render(
      <MobilePageHeader title="Ma page" showTitle={false} onBack={() => {}} />,
    );
    const header = screen.getByTestId('mobile-page-header');
    expect(header).toHaveClass('fixed', 'md:hidden');
    expect(header).toHaveAttribute('data-solid', 'false');
    scrollTo(40);
    expect(header).toHaveAttribute('data-solid', 'false');
    scrollTo(41);
    expect(header).toHaveAttribute('data-solid', 'true');
    rerender(
      <MobilePageHeader title="Ma page" showTitle={false} onBack={() => {}} solidAfter={200} />,
    );
    expect(header).toHaveAttribute('data-solid', 'false');
    scrollTo(0);
    expect(header).toHaveAttribute('data-solid', 'false');
  });

  it('titre au centre : visible ou caché selon showTitle, toujours caché aux lecteurs d’écran', () => {
    const { rerender } = render(
      <MobilePageHeader title="Mariage de Aïssatou" showTitle={false} onBack={() => {}} />,
    );
    const title = screen.getByTestId('sticky-title');
    expect(title).toHaveTextContent('Mariage de Aïssatou');
    expect(title).toHaveAttribute('aria-hidden', 'true');
    expect(title).toHaveClass('truncate', 'opacity-0');
    rerender(<MobilePageHeader title="Mariage de Aïssatou" showTitle onBack={() => {}} />);
    expect(title).toHaveAttribute('data-visible', 'true');
    expect(title).toHaveClass('opacity-100');
  });

  it('masque la navbar du téléphone seulement pendant qu’il est affiché', () => {
    expect(usePhoneNavbarStore.getState().requests).toBe(0);
    const { unmount } = render(
      <MobilePageHeader title="Ma page" showTitle={false} onBack={() => {}} />,
    );
    expect(usePhoneNavbarStore.getState().requests).toBe(1);
    unmount();
    expect(usePhoneNavbarStore.getState().requests).toBe(0);
  });

  it('sans onBack : pas de bouton Retour, une place vide de la même largeur garde le titre centré', () => {
    render(
      <MobilePageHeader
        title="Favoris"
        showTitle
        actions={<MobileHeaderButton aria-label="Créer">+</MobileHeaderButton>}
      />,
    );
    expect(screen.queryByRole('button', { name: 'Retour' })).toBeNull();
    const placeholder = screen.getByTestId('mobile-page-header-back-placeholder');
    // Même largeur que le bouton rond (44 px) : marges égales de part et d'autre du titre.
    expect(placeholder).toHaveClass('size-11', 'shrink-0');
    expect(placeholder).toHaveAttribute('aria-hidden', 'true');
    expect(placeholder.parentElement).toHaveClass('justify-between');
    expect(screen.getByTestId('sticky-title')).toHaveClass('inset-x-[7.25rem]', 'text-center');
    expect(screen.getByRole('button', { name: 'Créer' })).toBeInTheDocument();
  });

  it('revealOnScroll : invisible, sans clic et aria-hidden en haut ; visible et pleine avec showTitle', () => {
    const { rerender } = render(
      <MobilePageHeader
        title="Favoris"
        showTitle={false}
        revealOnScroll
        actions={<MobileHeaderButton aria-label="Créer">+</MobileHeaderButton>}
      />,
    );
    const header = screen.getByTestId('mobile-page-header');
    expect(header).toHaveAttribute('data-revealed', 'false');
    expect(header).toHaveAttribute('aria-hidden', 'true');
    expect(header).toHaveAttribute('inert');
    expect(header).toHaveClass(
      'fixed',
      'opacity-0',
      'pointer-events-none',
      'motion-reduce:transition-none',
    );
    // Ses boutons ne sont ni annoncés ni atteignables.
    expect(screen.queryByRole('button', { name: 'Créer' })).toBeNull();

    rerender(
      <MobilePageHeader
        title="Favoris"
        showTitle
        revealOnScroll
        actions={<MobileHeaderButton aria-label="Créer">+</MobileHeaderButton>}
      />,
    );
    expect(header).toHaveAttribute('data-revealed', 'true');
    expect(header).not.toHaveAttribute('aria-hidden');
    expect(header).not.toHaveAttribute('inert');
    expect(header).not.toHaveClass('opacity-0', 'pointer-events-none');
    // Fond plein dès qu'elle apparaît, sans attendre le seuil de défilement.
    expect(header).toHaveAttribute('data-solid', 'true');
    expect(screen.getByTestId('sticky-title')).toHaveAttribute('data-visible', 'true');
    expect(screen.getByRole('button', { name: 'Créer' })).toBeInTheDocument();
  });

  it('sans revealOnScroll : rien ne change (ni aria-hidden, ni opacité sur toute la barre)', () => {
    render(<MobilePageHeader title="Ma page" showTitle={false} onBack={() => {}} />);
    const header = screen.getByTestId('mobile-page-header');
    expect(header).not.toHaveAttribute('aria-hidden');
    expect(header).not.toHaveAttribute('data-revealed');
    expect(header).not.toHaveClass('opacity-0');
  });
});
