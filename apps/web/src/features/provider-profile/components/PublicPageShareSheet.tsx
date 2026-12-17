import { Check, Copy, Link2, Share } from 'lucide-react';
import { useState } from 'react';
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from '@/components/ui/drawer';

const ITEM =
  'flex h-13 w-full items-center gap-3 rounded-2xl bg-card px-4 text-left text-[15.5px] font-extrabold shadow-[inset_0_0_0_1.5px_var(--color-border)] outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring';

interface PublicPageShareSheetProps {
  open: boolean;
  onOpenChange(open: boolean): void;
  /** L'adresse publique de la fiche (`/prestataires/:slug`, avec le domaine). */
  url: string;
  providerName: string;
}

/**
 * « Ma page publique » sur téléphone (sprint T7, 17/12/2026) : le panneau du bas du bouton Partager.
 * Le lien de la page, « Copier le lien » (devient « Lien copié ») et, si le téléphone sait le faire (Web Share
 * API), « Partager avec… » : WhatsApp, SMS… Si la copie échoue, le lien reste sélectionnable à l'écran.
 */
export function PublicPageShareSheet({
  open,
  onOpenChange,
  url,
  providerName,
}: PublicPageShareSheetProps) {
  const [copy, setCopy] = useState<'idle' | 'done' | 'failed'>('idle');
  const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopy('done');
    } catch {
      setCopy('failed');
    }
  }

  async function shareWith() {
    try {
      await navigator.share({ title: `${providerName} sur Wenzee`, url });
    } catch {
      // Partage annulé : rien à dire.
    }
  }

  return (
    <Drawer
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) setCopy('idle');
      }}
    >
      <DrawerContent className="h-auto">
        <div className="flex flex-col gap-2.5 px-4 pt-2 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          <DrawerTitle className="text-xl font-black">Partager ma page</DrawerTitle>
          <DrawerDescription className="text-[15px] text-muted-foreground">
            Envoie ce lien à tes clients ou mets-le dans ta bio Instagram : ils arrivent directement
            sur ta fiche.
          </DrawerDescription>
          <p
            data-testid="public-page-url"
            className="mt-1 flex items-center gap-2.5 rounded-2xl bg-card px-4 py-3 text-sm text-muted-foreground shadow-[inset_0_0_0_1.5px_var(--color-border)]"
          >
            <Link2 className="size-4 shrink-0" aria-hidden />
            <span className="min-w-0 flex-1 truncate font-bold text-foreground select-all">
              {url.replace(/^https?:\/\//, '')}
            </span>
          </p>
          <button type="button" className={ITEM} onClick={() => void copyLink()}>
            {copy === 'done' ? (
              <Check className="size-5 text-success" aria-hidden />
            ) : (
              <Copy className="size-5" aria-hidden />
            )}
            {copy === 'done' ? 'Lien copié' : 'Copier le lien'}
          </button>
          {canShare && (
            <button type="button" className={ITEM} onClick={() => void shareWith()}>
              <Share className="size-5" aria-hidden />
              Partager avec…
              <span className="ml-auto text-sm font-semibold text-muted-foreground">
                WhatsApp, SMS…
              </span>
            </button>
          )}
          <p aria-live="polite" className="sr-only">
            {copy === 'done' && 'Lien de ta page copié.'}
          </p>
          {copy === 'failed' && (
            <p role="alert" className="text-sm">
              Copie impossible : sélectionne le lien ci-dessus pour le copier.
            </p>
          )}
        </div>
      </DrawerContent>
    </Drawer>
  );
}
