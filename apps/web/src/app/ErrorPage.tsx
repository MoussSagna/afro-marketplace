import { useEffect } from 'react';
import { Logo } from '@/components/Logo';
import { Button } from '@/components/ui/button';
import { pageExit } from '@/lib/leavePage';

/**
 * Ce que voit un visiteur quand une page plante, ou quand le site n'a pas pu démarrer.
 *
 * Elle n'utilise ni l'API, ni le routeur, ni les stores : ce sont peut-être eux qui sont en panne.
 * Les deux boutons rechargent donc vraiment le site. L'erreur est signalée par `captureError` (App.tsx, main.tsx).
 */
export function ErrorPage() {
  useEffect(() => {
    document.title = 'Un problème est survenu · Wenzee';
  }, []);
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col items-center justify-center gap-4 px-4 py-16 text-center">
      <Logo className="mb-4 h-11" />
      <h1 className="font-display text-3xl font-semibold">Un problème est survenu</h1>
      <p className="text-muted-foreground">
        La page n’a pas pu s’afficher. Recharge-la : cela suffit souvent. Si le problème continue,
        réessaie dans quelques minutes.
      </p>
      <div className="mt-2 flex flex-wrap justify-center gap-3">
        <Button onClick={() => pageExit.reload()}>Recharger la page</Button>
        <Button variant="outline" asChild>
          <a href="/">Retour à l’accueil</a>
        </Button>
      </div>
    </main>
  );
}
