import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { usePageMeta } from '@/hooks/usePageMeta';

export function NotFoundPage() {
  // Jamais dans Google (la page répond pourtant « 200 » : le site est monopage).
  usePageMeta('Page introuvable', 'Cette page n’existe pas ou plus.', { noindex: true });
  return (
    <section className="mx-auto flex max-w-xl flex-col items-center gap-4 px-4 py-24 text-center">
      <h1 className="font-display text-3xl font-semibold">Page introuvable</h1>
      <p className="text-muted-foreground">Cette page n’existe pas ou plus.</p>
      <Button asChild>
        <Link to="/">Retour à l’accueil</Link>
      </Button>
    </section>
  );
}
