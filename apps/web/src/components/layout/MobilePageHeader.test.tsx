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
});
