import { ApiError, useMyProviderProfile, type User } from '@afro/common';
import { ChevronRight, LogOut, UserRound } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { useTabRootHeader } from '@/components/layout/useTabRootHeader';
import {
  accountHomeGroups,
  accountSectionScreenHref,
  accountTypeLabel,
  cityAndMemberSince,
} from '../lib/accountHome';
import { personInitials } from '@/lib/initials';
import { useTutorialStore } from '@/stores/tutorial';
import { memberSince } from '../lib/accountSections';
import { useSaveAccount } from '../lib/useSaveAccount';
import { ProfilePhotoEditor } from './ProfilePhotoEditor';

const CARD = 'overflow-hidden rounded-[18px] bg-card shadow-card';
const ROW =
  'flex min-h-16 items-center gap-3.5 px-4 py-3.5 text-foreground transition-colors outline-none hover:bg-muted/60 focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:ring-inset';

/**
 * L'accueil de « Mon compte » sur TÉLÉPHONE (adresse sans `?rubrique=`), comme l'app : la photo et le nom en
 * haut, puis des cartes de lignes (une par rubrique, une par page d'aide), et « Se déconnecter ».
 * Chaque ligne est un vrai lien (sauf « Revoir le tutoriel », un bouton) ; une rubrique s'ouvre en plein écran (`AccountSectionScreen`).
 * Le titre « Mon compte » reste pour les lecteurs d'écran (h1 masqué), comme sur la maquette.
 */
export function AccountHome({ user, base }: { user: User; base: string }) {
  const navigate = useNavigate();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const isProvider = user.accountType === 'provider';
  const mine = useMyProviderProfile({ enabled: isProvider });
  // « Ma page publique » (sprint T7) : seulement une fois la fiche en ligne, comme dans le menu ordinateur.
  const groups = accountHomeGroups(user.accountType, base, {
    publishedPage: isProvider && mine.data?.profile.status === 'published',
  });
  const infoHref = accountSectionScreenHref('informations', base);
  // La barre « Profil » (le nom de l'onglet) apparaît quand l'en-tête du profil (photo, nom) sort de l'écran.
  // Prestataire compris (/pro/compte) : c'est aussi la racine de son onglet « Profil » (15/12/2026).
  const { header, titleRef } = useTabRootHeader({ title: 'Profil' });

  return (
    <div data-testid="account-home" className="flex flex-col gap-4">
      {header}
      <h1 className="sr-only">Mon compte</h1>

      <div ref={titleRef} className="flex items-center gap-4 px-1 pt-2 pb-2">
        <HomePhoto user={user} />
        <Link
          to={infoHref}
          aria-label={`${user.firstName} ${user.lastName} : informations personnelles`}
          className="-m-2 flex min-w-0 flex-1 items-center gap-2 rounded-2xl p-2 text-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
        >
          <span className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="text-[22px] leading-tight font-extrabold break-words">
              {user.firstName} {user.lastName}
            </span>
            <span className="truncate text-sm text-muted-foreground">{user.email}</span>
            <span className="mt-1 flex flex-wrap gap-1.5">
              <span
                data-testid="account-type-badge"
                className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-xs font-bold text-primary"
              >
                <UserRound className="size-3.5" strokeWidth={2.4} aria-hidden />
                {accountTypeLabel(user.accountType)}
              </span>
              <span className="rounded-full bg-card px-2.5 py-1 text-xs font-semibold text-muted-foreground">
                {cityAndMemberSince(user.city, memberSince(user.createdAt))}
              </span>
            </span>
          </span>
          <ChevronRight className="size-5 shrink-0" strokeWidth={2.2} aria-hidden />
        </Link>
      </div>

      {groups.map((group) => (
        <section
          key={group.id}
          aria-labelledby={`account-home-${group.id}`}
          className="flex flex-col gap-2"
        >
          <h2
            id={`account-home-${group.id}`}
            className="mx-1 mt-2 font-sans text-[13px] font-extrabold tracking-[0.06em] text-muted-foreground uppercase"
          >
            {group.title}
          </h2>
          <ul className={`${CARD} divide-y divide-border/70`}>
            {group.rows.map(({ id, label, description, href, icon: Icon }) => (
              <li key={id}>
                <HomeRow href={href}>
                  <span
                    aria-hidden
                    className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary"
                  >
                    <Icon className="size-5" strokeWidth={2} />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="text-base font-bold">{label}</span>
                    <span className="text-[13px] text-muted-foreground">{description}</span>
                  </span>
                  <ChevronRight
                    className="size-[18px] shrink-0 text-muted-foreground"
                    strokeWidth={2.2}
                    aria-hidden
                  />
                </HomeRow>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <button
        type="button"
        onClick={() => setConfirmOpen(true)}
        className={`${CARD} mt-2 flex min-h-14 items-center gap-3.5 px-4 text-left text-base font-extrabold text-destructive transition-colors outline-none hover:bg-red-50 focus-visible:ring-[3px] focus-visible:ring-ring`}
      >
        <LogOut className="size-[22px]" strokeWidth={2.2} aria-hidden />
        Se déconnecter
      </button>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        icon={LogOut}
        title="Se déconnecter ?"
        description="Vous devrez vous reconnecter pour retrouver vos demandes et vos messages."
        confirmLabel="Se déconnecter"
        sheetOnPhone
        onConfirm={() => {
          setConfirmOpen(false);
          void navigate('/deconnexion');
        }}
      />
    </div>
  );
}

/** Une ligne : un lien vers sa page, ou un bouton pour « Revoir le tutoriel » (sans adresse). */
function HomeRow({ href, children }: { href?: string; children: ReactNode }) {
  const replayTutorial = useTutorialStore((state) => state.replay);
  if (href) {
    return (
      <Link to={href} className={ROW}>
        {children}
      </Link>
    );
  }
  return (
    <button type="button" onClick={replayTutorial} className={`${ROW} w-full text-left`}>
      {children}
    </button>
  );
}

/**
 * La photo ronde avec son crayon. Sur l'accueil, il n'y a pas de bouton « Enregistrer » : la nouvelle photo
 * est envoyée dès qu'elle est choisie (dans « Informations personnelles », elle reste un aperçu jusqu'à
 * « Enregistrer les modifications », comme avant).
 */
function HomePhoto({ user }: { user: User }) {
  const { save, isPending } = useSaveAccount();
  const [status, setStatus] = useState<'idle' | 'saved' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);
  const saved = user.avatarUrl ?? '';

  async function onChange(url: string) {
    setStatus('idle');
    try {
      await save({ avatarUrl: url });
      setStatus('saved');
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : 'La photo n’a pas pu être enregistrée.');
      setStatus('error');
    }
  }

  return (
    <div className="flex flex-col items-center gap-1">
      <ProfilePhotoEditor
        variant="compact"
        value={saved}
        savedValue={saved}
        onChange={(url) => void onChange(url)}
        busy={isPending}
        initials={personInitials(user.firstName, user.lastName)}
        fullName={`${user.firstName} ${user.lastName}`}
        memberSince={memberSince(user.createdAt)}
      />
      {status === 'saved' && (
        <p role="status" className="sr-only">
          Photo de profil enregistrée
        </p>
      )}
      {status === 'error' && (
        <p role="alert" className="max-w-24 text-center text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
