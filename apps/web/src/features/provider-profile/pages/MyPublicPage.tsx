import { profileCompletion, useMyProviderProfile } from '@afro/common';
import { ArrowRight, Check, Eye, Link2, Pencil, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { useIsPhone } from '@/hooks/useIsPhone';
import { EmptyState } from '@/components/EmptyState';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ProviderProfilePage } from './ProviderProfilePage';

/**
 * « Ma page publique » (`/pro/ma-page`, refonte de l'espace pro, sprint 5, 15/12/2026, écran 6 de la maquette) :
 * le prestataire voit sa fiche comme un client, sans quitter son espace. En haut, un bandeau « Aperçu » avec
 * « Copier le lien » et « Modifier ma fiche » ; en dessous, la vraie page publique (`ProviderProfilePage`, mode
 * `embedded`) et, si la fiche n'est pas complète, un conseil visible seulement par lui.
 */
export function MyPublicPage() {
  const mine = useMyProviderProfile();
  const isPhone = useIsPhone();

  if (mine.isPending) {
    return (
      <div className="flex flex-col gap-4" role="status" aria-label="Chargement">
        <Skeleton className="h-16 rounded-2xl" />
        <Skeleton className="h-80 rounded-2xl" />
      </div>
    );
  }
  if (mine.isError) {
    return (
      <p role="alert" className="rounded-xl bg-red-50 p-4 text-destructive">
        Impossible de charger ta fiche. Réessaie dans un instant.
      </p>
    );
  }

  const { profile, media, offerings } = mine.data;
  if (profile.status !== 'published') {
    return (
      <EmptyState
        icon={Eye}
        title="Ta page n’est pas encore en ligne"
        description="Les clients la verront dès que ta fiche sera publiée. Tu peux la compléter en attendant."
        action={
          <Button asChild className="rounded-full">
            <Link to="/pro/profil">Compléter ma fiche</Link>
          </Button>
        }
      />
    );
  }

  const completion = profileCompletion(profile, media, offerings);
  const tip = completion.tips[0];

  // Téléphone (sprint T7, 17/12/2026) : pas de bandeau brun ; la page est celle du client, avec l'étiquette
  // « Aperçu · vue client », Partager en panneau du bas et « Modifier ma fiche » en bas. Le conseil passe sous les
  // onglets, avec une barre de progression.
  if (isPhone) {
    return (
      <div className="-mx-4 -mt-6">
        <ProviderProfilePage
          slug={profile.slug}
          embedded
          notice={tip && <CompletionTip percent={completion.percent} label={tip.label} phone />}
        />
      </div>
    );
  }

  return (
    // La page déborde des marges de l'espace pro : la couverture va d'un bord à l'autre, comme pour le client.
    <div className="-mx-4 -mt-6 md:-mx-8 md:-mt-8 lg:-mx-10">
      <PreviewBanner slug={profile.slug} />
      <ProviderProfilePage slug={profile.slug} embedded />
      {tip && <CompletionTip percent={completion.percent} label={tip.label} />}
    </div>
  );
}

/** « Visible seulement par toi » : où en est la fiche et la prochaine étape. Téléphone : sous les onglets. */
function CompletionTip({
  percent,
  label,
  phone = false,
}: {
  percent: number;
  label: string;
  phone?: boolean;
}) {
  if (phone) {
    return (
      <aside
        aria-label="Visible seulement par toi"
        className="flex gap-3 rounded-2xl border-[1.5px] border-dashed border-ochre/60 bg-accent/10 p-3.5 text-sm"
      >
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-ochre text-white">
          <Sparkles aria-hidden className="size-4" />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <p>
            <strong className="font-black">Visible seulement par toi</strong> · ta fiche est
            complète à {percent} %. Prochaine étape : {label.toLowerCase()}.
          </p>
          <div
            role="progressbar"
            aria-label="Fiche complète"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-1.5 overflow-hidden rounded-full bg-card"
          >
            <div className="h-full rounded-full bg-ochre" style={{ width: `${percent}%` }} />
          </div>
          <Link
            to="/pro/profil"
            className="inline-flex items-center gap-1 font-black text-primary hover:underline"
          >
            Compléter ma fiche
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        </div>
      </aside>
    );
  }
  return (
    <aside
      aria-label="Visible seulement par toi"
      className="mx-4 -mt-8 mb-8 flex flex-col gap-3 rounded-2xl border border-dashed border-ochre/60 bg-accent/10 p-5 sm:flex-row sm:items-center md:mx-8 lg:mx-10"
    >
      <Sparkles aria-hidden className="size-5 shrink-0 text-ochre" />
      <p className="flex-1 text-sm">
        <strong>Visible seulement par toi :</strong> ta fiche est complète à {percent} %. Prochaine
        étape : {label.toLowerCase()}.
      </p>
      <Link
        to="/pro/profil"
        className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
      >
        Compléter ma fiche
        <ArrowRight aria-hidden className="size-4" />
      </Link>
    </aside>
  );
}

/** Le bandeau brun du haut : ce qu'est cette page, copier le lien public, modifier la fiche. */
function PreviewBanner({ slug }: { slug: string }) {
  const [copy, setCopy] = useState<'idle' | 'done' | 'failed'>('idle');
  const url = `${window.location.origin}/prestataires/${slug}`;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopy('done');
    } catch {
      setCopy('failed');
    }
  }

  return (
    <section
      aria-label="Aperçu de ta page publique"
      className="sticky top-0 z-30 flex flex-col gap-3 bg-sidebar px-4 py-3 text-sidebar-foreground md:flex-row md:items-center md:px-8 lg:px-10"
    >
      <Eye aria-hidden className="hidden size-5 shrink-0 text-accent md:block" />
      <p className="flex-1 text-sm">
        <strong className="text-white">Aperçu de ta page publique</strong> · c’est exactement ce que
        voient les clients. Le bouton « Demander un devis » est désactivé pour toi.
      </p>
      <div className="flex gap-2">
        <Button
          type="button"
          variant="secondary"
          onClick={() => void copyLink()}
          className="rounded-xl bg-white/12 font-bold text-white hover:bg-white/20"
        >
          {copy === 'done' ? <Check aria-hidden /> : <Link2 aria-hidden />}
          {copy === 'done' ? 'Lien copié' : 'Copier le lien'}
        </Button>
        <Button
          asChild
          className="rounded-xl bg-accent font-bold text-accent-foreground hover:bg-accent/90"
        >
          <Link to="/pro/profil">
            <Pencil aria-hidden />
            Modifier ma fiche
          </Link>
        </Button>
      </div>
      <p aria-live="polite" className="sr-only">
        {copy === 'done' && 'Lien de ta page copié.'}
      </p>
      {copy === 'failed' && (
        <p className="text-sm md:basis-full">
          Copie impossible : voici le lien, <span className="font-semibold select-all">{url}</span>
        </p>
      )}
    </section>
  );
}
