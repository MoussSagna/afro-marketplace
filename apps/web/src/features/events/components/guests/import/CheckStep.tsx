import {
  guestFullName,
  previewGuestCsvImport,
  readGuestCsvLines,
  type EventGuest,
  type EventGuestCsvField,
  type EventGuestCsvLine,
  type EventGuestCsvLineState,
  type EventGuestImportDuplicates,
} from '@afro/common';
import { ArrowLeft, Check, CircleAlert, Copy, Loader2, RefreshCw, Upload } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useIsPhone } from '@/hooks/useIsPhone';
import { cn } from '@/lib/utils';
import { plural } from '../../../lib/eventDisplay';
import { guestPartyLabel } from '../../../lib/guestList';
import { PREVIEW_LINES, body, footer, type LoadedFile } from './ImportShared';

/* Étape 3 de l'import CSV des invités (`GuestImportDialog`) : vérifier chaque ligne (prêtes, doublons, erreurs). */

type LineFilter = 'all' | 'ready' | 'duplicate' | 'error';

const isReady = (state: EventGuestCsvLineState) => state.kind === 'add' || state.kind === 'update';
const matchesFilter = (state: EventGuestCsvLineState, filter: LineFilter) =>
  filter === 'all' ||
  (filter === 'ready'
    ? isReady(state)
    : filter === 'duplicate'
      ? state.kind === 'duplicate'
      : state.kind === 'error');

export function CheckStep({
  file,
  mapping,
  guests,
  duplicates,
  onDuplicatesChange,
  onBack,
  onImport,
  pending,
  error,
}: {
  file: LoadedFile;
  mapping: (EventGuestCsvField | null)[];
  guests: readonly EventGuest[];
  duplicates: EventGuestImportDuplicates;
  onDuplicatesChange(mode: EventGuestImportDuplicates): void;
  onBack(): void;
  onImport(
    rows: ReturnType<typeof previewGuestCsvImport>['rows'],
    lines: EventGuestCsvLine[],
  ): void;
  pending: boolean;
  error: string | null;
}) {
  const isPhone = useIsPhone();
  const [filter, setFilter] = useState<LineFilter>('all');
  const lines = useMemo(() => readGuestCsvLines(file.rows, mapping), [file, mapping]);
  const { states, rows } = useMemo(
    () => previewGuestCsvImport(guests, lines, duplicates),
    [guests, lines, duplicates],
  );
  // Des invités déjà présents dans la liste ? Le choix « ignorer / mettre à jour » n'a de sens qu'alors.
  const hasExisting = useMemo(
    () =>
      previewGuestCsvImport(guests, lines, 'skip').states.some(
        (s) => s.kind === 'duplicate' && s.reason === 'existing',
      ),
    [guests, lines],
  );
  const counts = {
    all: lines.length,
    ready: states.filter(isReady).length,
    duplicate: states.filter((s) => s.kind === 'duplicate').length,
    error: states.filter((s) => s.kind === 'error').length,
  };
  const shown = lines
    .map((line, i) => ({ line, state: states[i]! }))
    .filter(({ state }) => matchesFilter(state, filter));
  const byId = new Map(guests.map((g) => [g.id, g]));
  const cell = (line: EventGuestCsvLine, field: EventGuestCsvField) => {
    const column = mapping.indexOf(field);
    const value = 'row' in line ? line.row[field] : column >= 0 ? line.cells[column] : '';
    return typeof value === 'string' && value.trim() !== '' ? value.trim() : null;
  };

  const FILTERS: { id: LineFilter; label: string; icon?: typeof Check }[] = [
    { id: 'all', label: 'Toutes' },
    { id: 'ready', label: 'Prêtes', icon: Check },
    { id: 'duplicate', label: 'Doublons', icon: Copy },
    { id: 'error', label: 'Erreurs', icon: CircleAlert },
  ];

  return (
    <>
      <div className={body}>
        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Filtrer les lignes" className="flex flex-wrap gap-1.5">
            {FILTERS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                aria-pressed={filter === id}
                onClick={() => setFilter(id)}
                className={cn(
                  'flex h-9 items-center gap-1.5 rounded-full border bg-card px-3.5 text-sm font-bold focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                  filter === id && 'border-[#5a2410] bg-[#5a2410] text-primary-foreground',
                )}
              >
                {Icon && <Icon className="size-4" aria-hidden />}
                {label} <small className="text-xs font-extrabold opacity-70">{counts[id]}</small>
              </button>
            ))}
          </div>
          {shown.length > PREVIEW_LINES && (
            <span className="ml-auto text-sm text-muted-foreground">
              Aperçu des {PREVIEW_LINES} premières lignes sur {shown.length}
            </span>
          )}
        </div>

        {isPhone ? (
          // Téléphone : une carte par ligne (état, nom, numéro de ligne, détail), maquette `m-csv`.
          <ul aria-label="Lignes du fichier" className="mt-3 flex flex-col gap-2">
            {shown.slice(0, PREVIEW_LINES).map(({ line, state }) => {
              const name = [cell(line, 'firstName'), cell(line, 'lastName')]
                .filter(Boolean)
                .join(' ');
              const detail =
                state.kind === 'add'
                  ? [cell(line, 'group'), lineDetail(line, state, byId), cell(line, 'email')]
                      .filter(Boolean)
                      .join(' · ')
                  : lineDetail(line, state, byId);
              return (
                <li
                  key={line.line}
                  data-testid="import-line"
                  className="flex items-start gap-3 rounded-[16px] border bg-card p-3"
                >
                  <LineBadge state={state} compact />
                  <div className="min-w-0 flex-1">
                    <p className="flex items-baseline justify-between gap-2">
                      <b className="min-w-0 font-extrabold [overflow-wrap:anywhere]">
                        {name || 'Sans nom'}
                      </b>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        Ligne {line.line}
                      </span>
                    </p>
                    {detail && (
                      <p
                        className={cn(
                          'text-sm [overflow-wrap:anywhere]',
                          state.kind === 'error'
                            ? 'font-bold text-destructive'
                            : state.kind === 'duplicate'
                              ? 'font-bold text-warning'
                              : 'text-muted-foreground',
                        )}
                      >
                        {detail}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
            {shown.length === 0 && (
              <li className="py-6 text-center text-muted-foreground">Aucune ligne ici.</li>
            )}
          </ul>
        ) : (
          <>
            {/* Trop étroit, le tableau défile de côté : la zone doit pouvoir prendre le focus (clavier). */}
            <div
              role="region"
              aria-label="Lignes du fichier, défilement horizontal"
              tabIndex={0}
              className="mt-3 overflow-x-auto rounded-[16px] border focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <table
                aria-label="Lignes du fichier"
                className="w-full min-w-[760px] border-collapse text-sm"
              >
                <thead>
                  <tr className="border-b bg-[#fcf6ef] text-left text-xs font-extrabold tracking-wide text-muted-foreground uppercase">
                    {[
                      'Ligne',
                      'État',
                      'Prénom',
                      'Nom',
                      'E-mail',
                      'Téléphone',
                      'Groupe',
                      'Détail',
                    ].map((h) => (
                      <th key={h} scope="col" className="px-3 py-2.5">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {shown.slice(0, PREVIEW_LINES).map(({ line, state }) => (
                    <tr
                      key={line.line}
                      data-testid="import-line"
                      className="border-b last:border-b-0"
                    >
                      <td className="px-3 py-2.5 tabular-nums">{line.line}</td>
                      <td className="px-3 py-2.5">
                        <LineBadge state={state} />
                      </td>
                      {(['firstName', 'lastName', 'email', 'phone', 'group'] as const).map(
                        (field) => (
                          <td
                            key={field}
                            className={cn(
                              'px-3 py-2.5',
                              field === 'email' || field === 'group'
                                ? '[overflow-wrap:anywhere]'
                                : 'whitespace-nowrap',
                            )}
                          >
                            {cell(line, field) ?? <span className="text-[#c9b29b]">—</span>}
                          </td>
                        ),
                      )}
                      <td
                        className={cn(
                          'px-3 py-2.5',
                          state.kind === 'error' || state.kind === 'duplicate'
                            ? 'font-bold text-[#9a3412]'
                            : 'text-muted-foreground',
                        )}
                      >
                        {lineDetail(line, state, byId)}
                      </td>
                    </tr>
                  ))}
                  {shown.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-3 py-6 text-center text-muted-foreground">
                        Aucune ligne ici.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}

        {hasExisting && (
          <fieldset className="mt-4 grid gap-2.5 sm:grid-cols-2">
            <legend className="sr-only">Invités déjà dans ta liste</legend>
            {(
              [
                ['skip', 'Ignorer les doublons', 'Les invités déjà présents ne bougent pas.'],
                [
                  'update',
                  'Mettre à jour les invités existants',
                  'Les cases remplies du fichier remplacent les anciennes.',
                ],
              ] as const
            ).map(([mode, title, hint]) => (
              <label
                key={mode}
                className={cn(
                  'flex cursor-pointer gap-3 rounded-[16px] border p-3.5',
                  duplicates === mode && 'border-[#5a2410] bg-[#fdf3e7]',
                )}
              >
                <input
                  type="radio"
                  name="duplicates"
                  checked={duplicates === mode}
                  onChange={() => onDuplicatesChange(mode)}
                  className="mt-1 size-4 accent-[#5a2410]"
                />
                <span>
                  <span className="block font-extrabold">{title}</span>
                  <span className="text-sm text-muted-foreground">{hint}</span>
                </span>
              </label>
            ))}
          </fieldset>
        )}
      </div>
      <div className={footer}>
        <span
          role={error ? 'alert' : undefined}
          className={cn(error && 'font-bold text-destructive')}
        >
          {error ??
            (counts.error > 0
              ? `${counts.error > 1 ? `Les ${counts.error} lignes en erreur ne seront pas importées` : 'La ligne en erreur ne sera pas importée'}.`
              : 'Aucune erreur dans le fichier.')}
        </span>
        <div className="flex gap-2.5 max-md:[&>*]:flex-1">
          <Button variant="outline" className="h-11 rounded-full px-4 font-bold" onClick={onBack}>
            <ArrowLeft aria-hidden />
            Retour
          </Button>
          <Button
            variant="cta"
            className="h-11 rounded-full px-5 font-bold"
            disabled={counts.ready === 0 || pending}
            onClick={() => onImport(rows, lines)}
          >
            {pending ? <Loader2 className="animate-spin" aria-hidden /> : <Upload aria-hidden />}
            {counts.ready === 0 ? 'Rien à importer' : `Importer ${plural(counts.ready, 'invité')}`}
          </Button>
        </div>
      </div>
    </>
  );
}

const badgeBase = 'inline-flex h-7 items-center gap-1 rounded-full px-2.5 text-xs font-extrabold';

/** L'état d'une ligne ; `compact` (téléphone) : l'icône seule, le texte reste pour les lecteurs d'écran. */
function LineBadge({
  state,
  compact = false,
}: {
  state: EventGuestCsvLineState;
  compact?: boolean;
}) {
  const text = (label: string) => (compact ? <span className="sr-only">{label}</span> : label);
  const badge = cn(badgeBase, compact && 'w-9 shrink-0 justify-center px-0');
  switch (state.kind) {
    case 'add':
      return (
        <span className={cn(badge, 'bg-success-muted text-success')}>
          <Check className="size-3.5" aria-hidden />
          {text('Prêt')}
        </span>
      );
    case 'update':
      return (
        <span className={cn(badge, 'bg-success-muted text-success')}>
          <RefreshCw className="size-3.5" aria-hidden />
          {text('Mise à jour')}
        </span>
      );
    case 'duplicate':
      return (
        <span className={cn(badge, 'bg-warning-muted text-warning')}>
          <Copy className="size-3.5" aria-hidden />
          {text('Doublon')}
        </span>
      );
    case 'error':
      return (
        <span className={cn(badge, 'bg-red-50 text-destructive')}>
          <CircleAlert className="size-3.5" aria-hidden />
          {text('Erreur')}
        </span>
      );
  }
}

function lineDetail(
  line: EventGuestCsvLine,
  state: EventGuestCsvLineState,
  guests: ReadonlyMap<string, EventGuest>,
): string {
  const name = (id?: string) => {
    const guest = id ? guests.get(id) : undefined;
    return guest ? guestFullName(guest) : '';
  };
  switch (state.kind) {
    case 'error':
      return state.errors.join(' ; ');
    case 'update':
      return `Met à jour ${name(state.guestId)}`;
    case 'duplicate':
      return state.reason === 'existing'
        ? `Déjà dans ta liste (${name(state.guestId)})`
        : state.reason === 'file'
          ? 'Déjà plus haut dans le fichier'
          : 'E-mail et téléphone de deux invités différents';
    case 'add':
      return 'row' in line
        ? guestPartyLabel({
            companions: line.row.companions ?? 0,
            children: line.row.children ?? 0,
          })
        : '';
  }
}
