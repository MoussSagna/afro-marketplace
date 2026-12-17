import {
  PROVIDER_STATUS_LABELS,
  useAdminProviders,
  useCategories,
  type AdminProviderListItem,
  type AdminProviderSort,
  type AdminProviderTab,
  type Category,
  type ProviderProfile,
} from '@afro/common';
import {
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  MapPin,
  Search,
  Star,
  Store,
} from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router';
import { EmptyState } from '@/components/EmptyState';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';
import { Skeleton } from '@/components/ui/skeleton';
import { usePageMeta } from '@/hooks/usePageMeta';
import { cn } from '@/lib/utils';
import { AdminPageHeader } from '../components/AdminPageHeader';
import {
  AdminCell,
  AdminFeedback,
  AdminRow,
  AdminTable,
  StatusPill,
} from '../components/AdminTable';
import { ProviderActionsMenu } from '../components/ProviderActionsMenu';
import { ProviderThumbnail } from '../components/ProviderThumbnail';

/** Le message laissé par la fiche après une décision (`navigate(…, { state: { flash } })`). */
export interface AdminFlashState {
  flash?: string;
}

/** Les onglets, dans l'ordre, avec leur nom dans l'adresse (`?onglet=en-ligne`). */
const TABS: { value: AdminProviderTab; slug: string; label: string }[] = [
  { value: 'to_review', slug: 'a-valider', label: 'À valider' },
  { value: 'published', slug: 'en-ligne', label: 'En ligne' },
  { value: 'paused', slug: 'en-pause', label: 'En pause' },
  { value: 'changes_requested', slug: 'corrections', label: 'Corrections' },
  { value: 'closed', slug: 'refuses', label: 'Refusés · suspendus' },
  { value: 'all', slug: 'tous', label: 'Tous' },
];

const SORTS: { value: AdminProviderSort; label: string }[] = [
  { value: 'recent', label: 'Plus récents' },
  { value: 'name', label: 'Nom (A → Z)' },
  { value: 'rating', label: 'Meilleure note' },
];

/** Le ton de la pastille de chaque statut. */
const STATUS_TONE: Record<
  ProviderProfile['status'],
  'neutral' | 'success' | 'warning' | 'danger' | 'terra'
> = {
  draft: 'neutral',
  pending_review: 'warning',
  changes_requested: 'warning',
  published: 'success',
  paused: 'neutral',
  rejected: 'danger',
  suspended: 'danger',
};

/** « En ligne » plutôt que « Publié », « À valider » plutôt que « En cours de validation » : les mots des onglets. */
const STATUS_LABEL: Partial<Record<ProviderProfile['status'], string>> = {
  published: 'En ligne',
  pending_review: 'À valider',
};

const dateFormatter = new Intl.DateTimeFormat('fr-FR', {
  dateStyle: 'medium',
  timeZone: 'Europe/Paris',
});

/**
 * A2 bis (17/12/2026, maquette `topo-admin/maquette-prestataires/`) : tous les prestataires, rangés par onglet
 * de statut (« À valider » par défaut), avec une recherche (nom, ville, e-mail), un filtre par catégorie, un
 * tri et la pagination. « Examiner » ouvre la fiche de validation ; « Dossier » la même fiche, en lecture.
 * Sur téléphone, le tableau devient des cartes et les onglets défilent sur une ligne.
 */
export function ProvidersPage() {
  const [params, setParams] = useSearchParams();
  const tab = TABS.find((t) => t.slug === params.get('onglet'))?.value ?? 'to_review';
  const [text, setText] = useState('');
  const [q, setQ] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [sort, setSort] = useState<AdminProviderSort>('recent');
  const [page, setPage] = useState(1);
  const flash = (useLocation().state as AdminFlashState | null)?.flash;
  // Le message après une action du menu ⋮ (remplace celui laissé par la fiche).
  const [feedback, setFeedback] = useState<string | null>(null);
  const list = useAdminProviders({ tab, q, categoryId: categoryId || undefined, sort, page });
  const categories = useCategories();
  const searchId = useId();
  const categoryFieldId = useId();
  const sortFieldId = useId();
  usePageMeta('Prestataires');

  // On attend 300 ms après la dernière frappe avant de chercher.
  useEffect(() => {
    const timer = setTimeout(() => {
      setQ(text.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [text]);

  const chooseTab = (next: AdminProviderTab) => {
    setPage(1);
    const slug = TABS.find((t) => t.value === next)!.slug;
    setParams(next === 'to_review' ? {} : { onglet: slug }, { replace: true });
  };

  const groups = (categories.data ?? []).filter((c) => !c.parentId);
  const data = list.data;
  const pageCount = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <section aria-labelledby="providers-title" className="flex flex-col gap-6 sm:gap-7">
      <AdminPageHeader
        id="providers-title"
        title="Prestataires"
        description="Validez les nouveaux profils et gardez la main sur ceux qui sont en ligne."
      />
      {(feedback ?? flash) && (
        <AdminFeedback>
          <CircleCheck className="size-4 shrink-0" aria-hidden />
          {feedback ?? flash}
        </AdminFeedback>
      )}

      {/* Les onglets : une rangée qui défile sur téléphone, un bloc posé dès 640 px. */}
      <div
        role="group"
        aria-label="Filtrer par statut"
        className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:w-fit sm:gap-1 sm:rounded-xl sm:border sm:bg-card sm:p-1 sm:shadow-card"
      >
        {TABS.map((t) => {
          const active = t.value === tab;
          const count = data?.counts[t.value];
          return (
            <button
              key={t.value}
              type="button"
              aria-pressed={active}
              onClick={() => chooseTab(t.value)}
              className={cn(
                'flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-sm whitespace-nowrap transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring sm:rounded-lg sm:border-0',
                active
                  ? 'border-foreground bg-foreground font-bold text-background sm:bg-title-accent/12 sm:text-primary'
                  : 'bg-card text-muted-foreground hover:bg-muted hover:text-foreground',
              )}
            >
              {t.label}
              {count !== undefined && (
                <span
                  className={cn(
                    'flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-bold',
                    active ? 'bg-accent text-accent-foreground' : 'bg-muted text-foreground',
                  )}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
        <div className="relative w-full sm:max-w-sm sm:flex-1">
          <label htmlFor={searchId} className="sr-only">
            Rechercher un prestataire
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
            placeholder="Rechercher un nom, une ville, un e-mail"
            className="h-11 bg-card pl-9"
          />
        </div>
        <div className="flex gap-3">
          <div className="min-w-0 flex-1 sm:w-56 sm:flex-none">
            <label htmlFor={categoryFieldId} className="sr-only">
              Catégorie
            </label>
            <NativeSelect
              id={categoryFieldId}
              value={categoryId}
              onChange={(event) => {
                setCategoryId(event.target.value);
                setPage(1);
              }}
              className="h-11 bg-card"
            >
              <option value="">Toutes les catégories</option>
              {groups.map((group: Category) => (
                <option key={group.id} value={group.id}>
                  {group.name}
                </option>
              ))}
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
                setSort(event.target.value as AdminProviderSort);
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
            {data.total} prestataire{data.total > 1 ? 's' : ''}
          </p>
        )}
      </div>

      {list.isPending && (
        <Skeleton className="h-48 rounded-2xl" role="status" aria-label="Chargement" />
      )}
      {list.isError && (
        <p role="alert" className="rounded-xl bg-red-50 p-4 text-destructive">
          Impossible de charger les prestataires.
        </p>
      )}
      {data && data.total === 0 && (
        <EmptyState
          icon={Store}
          title={tab === 'to_review' && !q && !categoryId ? 'Rien à valider' : 'Aucun prestataire'}
          description={
            tab === 'to_review' && !q && !categoryId
              ? 'Tous les profils envoyés ont été traités.'
              : 'Aucun prestataire ne correspond à cette recherche.'
          }
        />
      )}
      {data && data.total > 0 && (
        <>
          <AdminTable
            caption="Prestataires"
            head={['Prestataire', 'Ville', 'Avis', 'Mis à jour le', 'Statut', 'Actions']}
          >
            {data.items.map((item) => (
              <ProviderRow
                key={item.profile.id}
                item={item}
                categories={categories.data ?? []}
                onDone={setFeedback}
              />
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

function ProviderRow({
  item,
  categories,
  onDone,
}: {
  item: AdminProviderListItem;
  categories: readonly Category[];
  onDone(message: string): void;
}) {
  const { profile, owner } = item;
  const nameId = `provider-${profile.id}`;
  const toReview = profile.status === 'pending_review';
  const category = categories.find((c) => profile.categoryIds.includes(c.id))?.name;
  const href = `/admin/prestataires/${profile.id}`;

  return (
    <AdminRow>
      <AdminCell label="Prestataire" primary className="md:min-w-80">
        <div className="flex items-center gap-3">
          <ProviderThumbnail name={profile.displayName} src={profile.coverUrl} />
          <div className="min-w-0">
            <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <Link
                id={nameId}
                to={href}
                className="text-base font-semibold text-foreground hover:text-primary hover:underline"
              >
                {profile.displayName}
              </Link>
              {profile.isProVerified && (
                <span className="inline-flex items-center gap-1 rounded-full bg-success-muted px-2 py-0.5 text-xs font-bold text-success">
                  <BadgeCheck className="size-3.5" aria-hidden />
                  Pro vérifié
                </span>
              )}
            </span>
            <span className="block text-sm text-muted-foreground">
              {[category, `${owner.firstName} ${owner.lastName}`.trim()]
                .filter(Boolean)
                .join(' · ')}
            </span>
          </div>
        </div>
      </AdminCell>
      <AdminCell label="Ville">
        <span className="flex items-center gap-1 whitespace-nowrap">
          <MapPin className="size-4 text-muted-foreground" aria-hidden />
          {profile.city || '—'}
        </span>
      </AdminCell>
      <AdminCell label="Avis" className="whitespace-nowrap">
        {profile.ratingCount === 0 ? (
          <span className="text-muted-foreground">Aucun avis</span>
        ) : (
          <span className="flex items-center gap-1">
            <Star className="size-4 fill-ochre text-ochre" aria-hidden />
            <span className="font-semibold">
              {profile.ratingAverage.toLocaleString('fr-FR', { maximumFractionDigits: 1 })}
            </span>
            <span className="text-muted-foreground">({profile.ratingCount})</span>
          </span>
        )}
      </AdminCell>
      <AdminCell label="Mis à jour le" className="whitespace-nowrap">
        {dateFormatter.format(new Date(profile.updatedAt))}
      </AdminCell>
      <AdminCell label="Statut">
        <StatusPill tone={STATUS_TONE[profile.status]}>
          {STATUS_LABEL[profile.status] ?? PROVIDER_STATUS_LABELS[profile.status]}
        </StatusPill>
      </AdminCell>
      <AdminCell label="Actions" primary className="md:text-right">
        <div className="flex items-center gap-2 md:justify-end">
          <Button
            asChild
            size="sm"
            variant={toReview ? 'default' : 'outline'}
            className="h-10 gap-1 px-4 has-[>svg]:px-4 max-md:flex-1"
          >
            <Link to={href} aria-describedby={nameId}>
              {toReview ? 'Examiner' : 'Dossier'}
              <ChevronRight className="size-4" aria-hidden />
            </Link>
          </Button>
          <ProviderActionsMenu item={item} onDone={onDone} />
        </div>
      </AdminCell>
    </AdminRow>
  );
}
