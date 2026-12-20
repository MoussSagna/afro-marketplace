import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderRoute } from '@/test/renderRoute';

const meta = (selector: string) => document.head.querySelector<HTMLMetaElement>(selector)?.content;

describe('usePageMeta (en-tête pour Google et les aperçus de partage)', () => {
  it('une page publique : titre, description, adresse officielle sans paramètres, Open Graph', async () => {
    renderRoute('/faq?source=whatsapp');
    await waitFor(() => expect(document.title).toBe('Questions fréquentes · Wenzee'));
    expect(meta('meta[property="og:title"]')).toBe('Questions fréquentes · Wenzee');
    expect(meta('meta[name="robots"]')).toBe('index, follow');
    expect(meta('meta[property="og:image"]')).toMatch(/\/og-wenzee\.jpg$/);
    const canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    expect(canonical?.href).toMatch(/\/faq$/);
  });

  it('une rubrique « bientôt disponible » reste hors de Google', async () => {
    renderRoute('/offres');
    await waitFor(() => expect(document.title).toBe('Offres & Deals · Wenzee'));
    expect(meta('meta[name="robots"]')).toBe('noindex, follow');
    expect(document.head.querySelector('link[rel="canonical"]')).toBeNull();
  });

  it('la page introuvable est marquée « noindex »', async () => {
    renderRoute('/cette-page-n-existe-pas');
    expect(await screen.findByRole('heading', { name: 'Page introuvable' })).toBeInTheDocument();
    await waitFor(() => expect(meta('meta[name="robots"]')).toBe('noindex, follow'));
  });
});
