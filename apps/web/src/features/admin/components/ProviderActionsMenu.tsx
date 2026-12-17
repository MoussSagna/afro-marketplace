import {
  ApiError,
  useSetUserStatus,
  useUpdateAdminProvider,
  type AdminProviderListItem,
} from '@afro/common';
import {
  BadgeCheck,
  BadgeX,
  Ban,
  Eye,
  FileText,
  Mail,
  MoreVertical,
  RotateCcw,
  UserX,
  type LucideIcon,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from '@/components/ui/drawer';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useIsPhone } from '@/hooks/useIsPhone';
import { cn } from '@/lib/utils';
import { ReasonDialog } from './ReasonDialog';

/** Une entrée du menu : un lien (`to` dans le site, `href` externe) ou une action (`onSelect`). */
interface Action {
  label: string;
  icon: LucideIcon;
  to?: string;
  href?: string;
  onSelect?(): void;
  danger?: boolean;
  /** Un trait avant cette entrée (ordinateur). */
  separated?: boolean;
}

/**
 * Le menu ⋮ d'une ligne de la page « Prestataires » (A2 bis, 17/12/2026, maquette
 * `topo-admin/maquette-prestataires/`) : voir la fiche publique (si en ligne), voir le dossier, écrire par
 * e-mail, donner ou retirer le badge « Pro vérifié » (il faut un SIRET pour le donner), dépublier ou remettre en
 * ligne, suspendre le compte. Dépublier et suspendre demandent un motif (inscrit au journal).
 * Ordinateur : menu déroulant ; téléphone : panneau du bas.
 */
export function ProviderActionsMenu({
  item,
  onDone,
}: {
  item: AdminProviderListItem;
  onDone(message: string): void;
}) {
  const { profile, owner } = item;
  const name = profile.displayName;
  const isPhone = useIsPhone();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [dialog, setDialog] = useState<'unpublish' | 'suspend' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const update = useUpdateAdminProvider(profile.id);
  const setUserStatus = useSetUserStatus(profile.userId);

  const run = (promise: Promise<unknown>, message: string) =>
    promise.then(() => {
      setError(null);
      onDone(message);
    });
  const runQuietly = (promise: Promise<unknown>, message: string) =>
    run(promise, message).catch((e: unknown) =>
      setError(e instanceof ApiError ? e.message : 'L’action a échoué.'),
    );

  const actions: Action[] = [
    ...(profile.status === 'published'
      ? [{ label: 'Voir la fiche publique', icon: Eye, to: `/prestataires/${profile.slug}` }]
      : []),
    { label: 'Voir le dossier', icon: FileText, to: `/admin/prestataires/${profile.id}` },
    ...(owner.email
      ? [{ label: 'Écrire par e-mail', icon: Mail, href: `mailto:${owner.email}` }]
      : []),
    profile.isProVerified
      ? {
          label: 'Retirer le badge « Pro vérifié »',
          icon: BadgeX,
          separated: true,
          onSelect: () =>
            void runQuietly(
              update.mutateAsync({ action: 'set_pro_verified', isProVerified: false }),
              `Badge « Pro vérifié » retiré à « ${name} ».`,
            ),
        }
      : {
          label: 'Donner le badge « Pro vérifié »',
          icon: BadgeCheck,
          separated: true,
          onSelect: () =>
            void runQuietly(
              update.mutateAsync({ action: 'set_pro_verified', isProVerified: true }),
              `Badge « Pro vérifié » donné à « ${name} ».`,
            ),
        },
    ...(profile.status === 'published'
      ? [{ label: 'Dépublier…', icon: Ban, onSelect: () => setDialog('unpublish') }]
      : profile.status === 'suspended'
        ? [
            {
              label: 'Remettre en ligne',
              icon: RotateCcw,
              onSelect: () =>
                void runQuietly(
                  update.mutateAsync({ action: 'republish' }),
                  `« ${name} » est de nouveau en ligne.`,
                ),
            },
          ]
        : []),
    ...(owner.status === 'active'
      ? [
          {
            label: 'Suspendre le compte…',
            icon: UserX,
            danger: true,
            separated: true,
            onSelect: () => setDialog('suspend'),
          },
        ]
      : []),
  ];

  const sheetItem =
    'flex min-h-12 w-full items-center gap-3 rounded-[14px] bg-card px-3.5 text-[15.5px] font-bold shadow-[inset_0_0_0_1.5px_var(--color-border)] outline-none focus-visible:ring-[3px] focus-visible:ring-ring';

  const trigger = (
    <button
      type="button"
      aria-label={`Actions pour ${name}`}
      onClick={isPhone ? () => setSheetOpen(true) : undefined}
      className="flex size-10 shrink-0 items-center justify-center rounded-full border bg-card transition-colors outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring"
    >
      <MoreVertical className="size-5" aria-hidden />
    </button>
  );

  return (
    <>
      {isPhone ? (
        <>
          {trigger}
          <Drawer open={sheetOpen} onOpenChange={setSheetOpen}>
            <DrawerContent className="h-auto">
              <div className="flex flex-col gap-2 px-4 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
                <DrawerTitle className="px-1 pb-1 text-lg font-extrabold">{name}</DrawerTitle>
                <DrawerDescription className="sr-only">
                  Les actions sur ce prestataire.
                </DrawerDescription>
                {actions.map((action) => {
                  const className = cn(sheetItem, action.danger && 'text-destructive');
                  const content = (
                    <>
                      <action.icon aria-hidden className="size-5" />
                      {action.label}
                    </>
                  );
                  if (action.to)
                    return (
                      <Link key={action.label} to={action.to} className={className}>
                        {content}
                      </Link>
                    );
                  if (action.href)
                    return (
                      <a key={action.label} href={action.href} className={className}>
                        {content}
                      </a>
                    );
                  return (
                    <button
                      key={action.label}
                      type="button"
                      className={className}
                      onClick={() => {
                        setSheetOpen(false);
                        action.onSelect?.();
                      }}
                    >
                      {content}
                    </button>
                  );
                })}
              </div>
            </DrawerContent>
          </Drawer>
        </>
      ) : (
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-72 rounded-xl p-1.5">
            {actions.map((action) => (
              <div key={action.label} className="contents">
                {action.separated && <DropdownMenuSeparator />}
                {action.to ? (
                  <DropdownMenuItem asChild>
                    <Link to={action.to}>
                      <action.icon aria-hidden />
                      {action.label}
                    </Link>
                  </DropdownMenuItem>
                ) : action.href ? (
                  <DropdownMenuItem asChild>
                    <a href={action.href}>
                      <action.icon aria-hidden />
                      {action.label}
                    </a>
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem
                    variant={action.danger ? 'destructive' : 'default'}
                    onSelect={() => action.onSelect?.()}
                  >
                    <action.icon aria-hidden />
                    {action.label}
                  </DropdownMenuItem>
                )}
              </div>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
      {error && (
        <p role="alert" className="mt-2 text-left text-sm text-destructive md:max-w-56">
          {error}
        </p>
      )}
      <ReasonDialog
        open={dialog === 'unpublish'}
        onOpenChange={(open) => setDialog(open ? 'unpublish' : null)}
        title={`Dépublier « ${name} »`}
        description="Le profil sort de la recherche. Le prestataire garde son compte et verra le motif."
        confirmLabel="Dépublier"
        minLength={10}
        destructive
        onConfirm={(reason) =>
          run(update.mutateAsync({ action: 'unpublish', reason }), `« ${name} » est dépublié.`)
        }
      />
      <ReasonDialog
        open={dialog === 'suspend'}
        onOpenChange={(open) => setDialog(open ? 'suspend' : null)}
        title={`Suspendre le compte de ${owner.firstName} ${owner.lastName}`.trim()}
        description="Le compte ne peut plus se connecter et son profil sort de la recherche. Vous pourrez le réactiver depuis « Utilisateurs »."
        confirmLabel="Suspendre le compte"
        minLength={10}
        destructive
        onConfirm={(note) =>
          run(
            setUserStatus.mutateAsync({ status: 'suspended', note }),
            `Le compte de « ${name} » est suspendu.`,
          )
        }
      />
    </>
  );
}
