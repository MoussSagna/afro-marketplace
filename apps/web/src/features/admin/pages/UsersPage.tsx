import {
  ACCOUNT_TYPE_LABELS,
  USER_STATUS_LABELS,
  useAdminUsers,
  type AdminUserListItem,
  type AdminUserSort,
  type AdminUserStatusFilter,
  type AdminUserType,
} from '@afro/common';
import { ChevronLeft, ChevronRight, Search, Users } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { EmptyState } from '@/components/EmptyState';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';
import { Skeleton } from '@/components/ui/skeleton';
import { usePageMeta } from '@/hooks/usePageMeta';
import { AdminPageHeader } from '../components/AdminPageHeader';
import { AdminCell, AdminRow, AdminTable, StatusPill } from '../components/AdminTable';
import { AdminTabs } from '../components/AdminTabs';

/** Les onglets, dans l'ordre, avec leur nom dans l'adresse (`?type=prestataires`). */
const TABS: { value: AdminUserType; slug: string; label: string }[] = [
  { value: 'all', slug: 'tous', label: 'Tous' },
  { value: 'client', slug: 'clients', label: 'Clients' },
  { value: 'provider', slug: 'prestataires', label: 'Prestataires' },
  { value: 'admin', slug: 'admins', label: 'Admins' },
];

const SORTS: { value: AdminUserSort; label: string }[] = [
  { value: 'recent', label: 'Plus récents' },
  { value: 'name', label: 'Nom (A → Z)' },
];

const dateFormatter = new Intl.DateTimeFormat('fr-FR', {
  dateStyle: 'medium',
  timeZone: 'Europe/Paris',
});

/**
 * A4 bis (17/12/2026, maquette `topo-admin/maquette-utilisateurs/`) : les comptes, rangés par onglet de type
 * (tous, clients, prestataires, admins), avec une recherche (nom, e-mail, ville, nom de la fiche), un filtre de
 * statut, un tri (plus récents par défaut) et la pagination. Suspendre ou réactiver demande un motif.
 */
export function UsersPage() {
  const [params, setParams] = useSearchParams();
  const type = TABS.find((t) => t.slug === params.get('type'))?.value ?? 'all';
  const [text, setText] = useState('');
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<AdminUserStatusFilter | ''>('');
  const [sort, setSort] = useState<AdminUserSort>('recent');
  const [page, setPage] = useState(1);
  const users = useAdminUsers({ type, q, status: status || undefined, sort, page });
  const searchId = useId();
  const statusFieldId = useId();
  const sortFieldId = useId();
  usePageMeta('Utilisateurs');

  // On attend 300 ms après la dernière frappe avant de chercher.
  useEffect(() => {
    const timer = setTimeout(() => {
      setQ(text.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [text]);

  const chooseType = (next: AdminUserType) => {
    setPage(1);
    const slug = TABS.find((t) => t.value === next)!.slug;
    setParams(next === 'all' ? {} : { type: slug }, { replace: true });
  };

  const data = users.data;
  const pageCount = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <section aria-labelledby="users-title" className="flex flex-col gap-6 sm:gap-7">
      <AdminPageHeader
        id="users-title"
        title="Utilisateurs"
        description="Retrouvez un compte, voyez son activité, suspendez-le si besoin."
      />
      <AdminTabs
        label="Filtrer par type de compte"
        tabs={TABS}
        value={type}
        counts={data?.counts}
        onChange={chooseType}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
        <div className="relative w-full sm:max-w-sm sm:flex-1">
          <label htmlFor={searchId} className="sr-only">
            Rechercher un compte
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            id={searchId}
            type="search"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Rechercher un nom, un e-mail, une ville"
            className="h-11 bg-card pl-9"
          />
        </div>
        <div className="flex gap-3">
          <div className="min-w-0 flex-1 sm:w-48 sm:flex-none">
            <label htmlFor={statusFieldId} className="sr-only">
              Statut
            </label>
            <NativeSelect
              id={statusFieldId}
              value={status}
              onChange={(event) => {
                setStatus(event.target.value as AdminUserStatusFilter | '');
                setPage(1);
              }}
              className="h-11 bg-card"
            >
              <option value="">Tous les statuts</option>
              <option value="active">Actifs</option>
              <option value="suspended">Suspendus</option>
            </NativeSelect>
          </div>
          <div className="min-w-0 flex-1 sm:w-48 sm:flex-none">
            <label htmlFor={sortFieldId} className="sr-only">
              Trier
            </label>
            <NativeSelect
              id={sortFieldId}
              value={sort}
              onChange={(event) => {
                setSort(event.target.value as AdminUserSort);
                setPage(1);
              }}
              className="h-11 bg-card"
            >
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </NativeSelect>
          </div>
        </div>
        {data && (
          <p className="text-sm text-muted-foreground sm:ml-auto sm:self-center" aria-live="polite">
            {data.total} compte{data.total > 1 ? 's' : ''}
          </p>
        )}
      </div>

      {users.isPending && (
        <Skeleton className="h-48 rounded-2xl" role="status" aria-label="Chargement" />
      )}
      {users.isError && (
        <p role="alert" className="rounded-xl bg-red-50 p-4 text-destructive">
          Impossible de charger les comptes.
        </p>
      )}
      {data && data.items.length === 0 && (
        <EmptyState
          icon={Users}
          title="Aucun compte trouvé"
          description="Vérifie l’orthographe ou change de filtre."
        />
      )}
      {data && data.items.length > 0 && (
        <>
          <AdminTable
            caption="Comptes"
            head={['Utilisateur', 'Type de compte', 'Ville', 'Inscrit le', 'Statut', 'Action']}
          >
            {data.items.map((user) => (
              <UserRow key={user.id} user={user} />
            ))}
          </AdminTable>
          {pageCount > 1 && (
            <nav aria-label="Pages" className="flex items-center justify-center gap-3">
              <Button
                size="sm"
                variant="outline"
                className="h-10"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
              >
                <ChevronLeft aria-hidden />
                Précédent
              </Button>
              <span className="text-sm">
                Page {page} sur {pageCount}
              </span>
              <Button
                size="sm"
                variant="outline"
                className="h-10"
                disabled={page >= pageCount}
                onClick={() => setPage(page + 1)}
              >
                Suivant
                <ChevronRight aria-hidden />
              </Button>
            </nav>
          )}
        </>
      )}
    </section>
  );
}

function UserRow({ user }: { user: AdminUserListItem }) {
  const name = `${user.firstName} ${user.lastName}`;
  const isAdmin = user.isAdmin;
  const href = `/admin/utilisateurs/${user.id}`;
  const initials = `${user.firstName.charAt(0)}${user.lastName.replace(/[^\p{L}]/gu, '').charAt(0)}`;

  return (
    <AdminRow>
      <AdminCell label="Utilisateur" primary>
        <div className="flex items-center gap-3">
          <Avatar className="size-10">
            {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt="" />}
            <AvatarFallback className="bg-secondary font-semibold text-primary">
              {initials.toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <Link
              to={href}
              className="block font-semibold whitespace-nowrap text-foreground hover:text-primary hover:underline"
            >
              {name}
            </Link>
            <span className="block text-sm break-all text-muted-foreground md:break-normal">
              {user.email}
            </span>
          </div>
        </div>
      </AdminCell>
      <AdminCell label="Type de compte">
        <span className="flex flex-wrap gap-1">
          {isAdmin ? (
            <StatusPill tone="terra">Admin</StatusPill>
          ) : (
            <StatusPill tone="neutral">{ACCOUNT_TYPE_LABELS[user.accountType]}</StatusPill>
          )}
        </span>
        {user.providerDisplayName && (
          <span className="mt-1 block text-sm text-muted-foreground">
            {user.providerDisplayName}
          </span>
        )}
      </AdminCell>
      <AdminCell label="Ville">{user.city ?? '—'}</AdminCell>
      <AdminCell label="Inscrit le" className="whitespace-nowrap">
        {dateFormatter.format(new Date(user.createdAt))}
      </AdminCell>
      <AdminCell label="Statut">
        <StatusPill tone={user.status === 'active' ? 'success' : 'danger'}>
          {USER_STATUS_LABELS[user.status]}
        </StatusPill>
      </AdminCell>
      <AdminCell label="Action" className="md:text-right">
        <Button asChild size="sm" variant="outline" className="h-9 rounded-full">
          <Link to={href} aria-label={`Voir la fiche de ${name}`}>
            Voir la fiche
            <ChevronRight aria-hidden />
          </Link>
        </Button>
      </AdminCell>
    </AdminRow>
  );
}
