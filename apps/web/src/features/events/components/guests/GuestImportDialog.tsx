import {
  ApiError,
  EVENT_GUEST_CSV_FIELDS,
  EVENT_GUEST_CSV_FIELD_LABELS,
  EVENT_GUEST_IMPORT_MAX,
  eventGuestCsvTemplate,
  guessGuestCsvMapping,
  guestFullName,
  parseCsv,
  previewGuestCsvImport,
  readGuestCsvLines,
  rejectedGuestCsvLines,
  useImportEventGuests,
  type EventGuest,
  type EventGuestCsvField,
  type EventGuestCsvLine,
  type EventGuestCsvLineState,
  type EventGuestImportDuplicates,
  type EventGuestImportResult,
  type PlannedEvent,
} from '@afro/common';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleAlert,
  CircleCheck,
  Copy,
  Download,
  FileSpreadsheet,
  FolderOpen,
  Loader2,
  RefreshCw,
  Upload,
} from 'lucide-react';
import { useId, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { NativeSelect } from '@/components/ui/native-select';
import { useIsPhone } from '@/hooks/useIsPhone';
import { downloadCsv } from '@/lib/downloadCsv';
import { cn } from '@/lib/utils';
import { plural } from '../../lib/eventDisplay';
import { guestPartyLabel } from '../../lib/guestList';

/** Un fichier CSV au plus de 1 Mo (une liste de 1 000 invités en fait bien moins). */
const MAX_FILE_BYTES = 1024 * 1024;
/** Les lignes montrées à l'étape « Vérification » (le compte, lui, porte sur tout le fichier). */
const PREVIEW_LINES = 100;

const STEPS = ['Fichier', 'Colonnes', 'Vérification', 'Terminé'] as const;
type Step = 0 | 1 | 2 | 3;

interface LoadedFile {
  name: string;
  headers: string[];
  rows: string[][];
  separator: string;
}

/**
 * Le texte d'un fichier CSV : UTF-8 (Google Sheets, Numbers, Excel « CSV UTF-8 »), sinon Windows-1252
 * (« CSV » d'Excel sous Windows), pour que les accents restent lisibles dans les deux cas.
 */
async function readFileText(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(buffer);
  } catch {
    return new TextDecoder('windows-1252').decode(buffer);
  }
}

/** Lit et contrôle le fichier choisi : sinon le message à afficher. */
async function loadFile(file: File): Promise<LoadedFile | string> {
  if (!/\.(csv|txt)$/i.test(file.name)) {
    return 'Ce fichier n’est pas un CSV. Dans Excel ou Google Sheets : « Enregistrer sous » ou « Télécharger » au format CSV.';
  }
  if (file.size > MAX_FILE_BYTES) return 'Ce fichier dépasse 1 Mo. Coupe-le en plusieurs fichiers.';
  const { rows, separator } = parseCsv(await readFileText(file));
  const [headers, ...data] = rows;
  if (!headers || data.length === 0) {
    return 'Ce fichier ne contient aucun invité : la première ligne donne les titres des colonnes, les suivantes un invité chacune.';
  }
  if (data.length > EVENT_GUEST_IMPORT_MAX) {
    return `Ce fichier a ${data.length} lignes : ${EVENT_GUEST_IMPORT_MAX} au maximum. Coupe-le en plusieurs fichiers.`;
  }
  return {
    name: file.name,
    headers: headers.map((h, i) => h.trim() || `Colonne ${i + 1}`),
    rows: data,
    separator: separator === '\t' ? 'tabulation' : `« ${separator} »`,
  };
}

/**
 * Importer des invités depuis un fichier CSV, en 4 étapes (maquette `d-csv-1` à `d-csv-4`) : le fichier,
 * les colonnes (devinées d'après leurs titres, corrigeables), la vérification ligne par ligne (le même
 * plan que le serveur : prêtes, doublons, erreurs) et le rapport. Rien n'est ajouté avant le bouton
 * « Importer » ; l'import est alors tout ou rien.
 */
export function GuestImportDialog({
  event,
  guests,
  open,
  onOpenChange,
}: {
  event: PlannedEvent;
  guests: readonly EventGuest[];
  open: boolean;
  onOpenChange(open: boolean): void;
}) {
  const [step, setStep] = useState<Step>(0);
  const [file, setFile] = useState<LoadedFile | null>(null);
  const [mapping, setMapping] = useState<(EventGuestCsvField | null)[]>([]);
  const [duplicates, setDuplicates] = useState<EventGuestImportDuplicates>('skip');
  const [report, setReport] = useState<{
    result: EventGuestImportResult;
    lines: EventGuestCsvLine[];
  } | null>(null);
  const importGuests = useImportEventGuests(event.id);

  function takeFile(loaded: LoadedFile) {
    setFile(loaded);
    setMapping(guessGuestCsvMapping(loaded.headers));
    setStep(1);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden rounded-[24px] p-0 sm:max-w-[960px] max-md:top-0 max-md:left-0 max-md:h-dvh max-md:max-h-dvh max-md:w-full max-md:max-w-full max-md:translate-x-0 max-md:translate-y-0 max-md:rounded-none">
        <DialogHeader className="gap-1 border-b px-6 pt-6 pb-4 text-left max-md:px-4 max-md:pt-4 max-md:pr-14 sm:text-left">
          <DialogTitle className="font-sans text-2xl font-black">Importer des invités</DialogTitle>
          <DialogDescription>
            Depuis un fichier CSV (Excel, Google Sheets, Numbers, export de contacts).
          </DialogDescription>
          <Steps current={step} />
          {/* Téléphone : l'étape en une ligne, la frise des 4 étapes prendrait la moitié de l'écran. */}
          <p className="text-sm font-extrabold md:hidden">
            Étape {step + 1} sur {STEPS.length} · {STEPS[step]}
            {file && step > 0 && (
              <span className="font-bold text-muted-foreground"> · {file.name}</span>
            )}
          </p>
        </DialogHeader>
        {step === 0 && <FileStep onFile={takeFile} />}
        {step === 1 && file && (
          <ColumnsStep
            file={file}
            mapping={mapping}
            onMappingChange={setMapping}
            onChangeFile={() => setStep(0)}
            onNext={() => setStep(2)}
          />
        )}
        {step === 2 && file && (
          <CheckStep
            file={file}
            mapping={mapping}
            guests={guests}
            duplicates={duplicates}
            onDuplicatesChange={setDuplicates}
            onBack={() => setStep(1)}
            pending={importGuests.isPending}
            error={
              importGuests.error instanceof ApiError
                ? importGuests.error.message
                : importGuests.isError
                  ? 'L’import a échoué. Vérifie ta connexion et réessaie : rien n’a été ajouté.'
                  : null
            }
            onImport={(rows, lines) =>
              importGuests.mutate(
                { guests: rows, duplicates },
                {
                  onSuccess: (result) => {
                    setReport({ result, lines });
                    setStep(3);
                  },
                },
              )
            }
          />
        )}
        {step === 3 && file && report && (
          <ReportStep
            event={event}
            file={file}
            lines={report.lines}
            result={report.result}
            onClose={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function Steps({ current }: { current: Step }) {
  return (
    <ol
      aria-label="Étapes de l’import"
      className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 max-md:hidden"
    >
      {STEPS.map((label, index) => {
        const done = index < current;
        const active = index === current;
        return (
          <li
            key={label}
            aria-current={active ? 'step' : undefined}
            className="flex items-center gap-2 text-sm font-extrabold"
          >
            {index > 0 && <span aria-hidden className="h-px w-8 bg-border sm:w-12" />}
            <span
              aria-hidden
              className={cn(
                'flex size-7 items-center justify-center rounded-full border text-xs',
                done && 'border-success bg-success text-white',
                active && 'border-[#5a2410] bg-[#5a2410] text-primary-foreground',
              )}
            >
              {done ? <Check className="size-4" /> : index + 1}
            </span>
            <span className={cn(!active && !done && 'text-muted-foreground')}>
              {label}
              {done && <span className="sr-only"> (fait)</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

const body = 'flex-1 overflow-y-auto px-6 py-5 max-md:px-4';
const footer =
  'flex flex-wrap items-center justify-between gap-3 border-t bg-[#fcf6ef] px-6 py-4 text-sm text-muted-foreground max-md:flex-col-reverse max-md:items-stretch max-md:px-4 max-md:pb-[max(1rem,env(safe-area-inset-bottom))] max-md:text-center';

// ------------------------------------------------------------------ 1. Fichier

function FileStep({ onFile }: { onFile(file: LoadedFile): void }) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [reading, setReading] = useState(false);
  const [dragging, setDragging] = useState(false);

  async function take(file: File | undefined) {
    if (!file) return;
    setReading(true);
    setError(null);
    const loaded = await loadFile(file).catch(() => 'Ce fichier n’a pas pu être lu.');
    setReading(false);
    if (typeof loaded === 'string') setError(loaded);
    else onFile(loaded);
  }

  return (
    <div className={body}>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void take(e.dataTransfer.files[0]);
        }}
        className={cn(
          'flex flex-col items-center gap-2 rounded-[20px] border-2 border-dashed px-6 py-10 text-center',
          dragging ? 'border-primary bg-muted' : 'border-border',
        )}
      >
        <span className="flex size-16 items-center justify-center rounded-[20px] bg-muted text-primary">
          <FileSpreadsheet className="size-8" aria-hidden />
        </span>
        <p className="text-lg font-black">Glisse ton fichier ici</p>
        <p className="text-sm text-muted-foreground">ou</p>
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept=".csv,text/csv,.txt"
          className="sr-only"
          aria-label="Choisir un fichier CSV"
          onChange={(e) => {
            void take(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
        <Button
          type="button"
          className="h-11 rounded-full bg-[#5a2410] px-5 font-bold hover:bg-[#5a2410]/90"
          disabled={reading}
          onClick={() => inputRef.current?.click()}
        >
          {reading ? <Loader2 className="animate-spin" aria-hidden /> : <FolderOpen aria-hidden />}
          Choisir un fichier
        </Button>
        <p className="text-[13.5px] text-muted-foreground">
          Format .csv, {EVENT_GUEST_IMPORT_MAX.toLocaleString('fr-FR')} lignes et 1 Mo au maximum
        </p>
        {error && (
          <p
            role="alert"
            className="mt-2 rounded-[12px] bg-red-50 px-3 py-2 text-sm font-semibold text-destructive"
          >
            {error}
          </p>
        )}
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-[16px] bg-muted p-4 text-sm">
          <p className="flex items-center gap-2 font-extrabold">
            <Download className="size-4" aria-hidden />
            Pas de fichier prêt ?
          </p>
          <p className="mt-1 text-muted-foreground">
            Télécharge{' '}
            <button
              type="button"
              className="font-bold text-primary underline-offset-2 hover:underline"
              onClick={() => downloadCsv('modele-invites-wenzee.csv', eventGuestCsvTemplate())}
            >
              notre modèle CSV
            </button>
            , remplis-le dans Excel ou Google Sheets, puis enregistre-le en CSV.
          </p>
        </div>
        <div className="rounded-[16px] bg-muted p-4 text-sm">
          <p className="font-extrabold">Ce qu’il faut</p>
          <p className="mt-1 text-muted-foreground">
            Une ligne de titres, puis un invité par ligne. Prénom et Nom sont obligatoires ; e-mail,
            téléphone, groupe, réponse et accompagnants sont facultatifs.
          </p>
        </div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ 2. Colonnes

function ColumnsStep({
  file,
  mapping,
  onMappingChange,
  onChangeFile,
  onNext,
}: {
  file: LoadedFile;
  mapping: (EventGuestCsvField | null)[];
  onMappingChange(mapping: (EventGuestCsvField | null)[]): void;
  onChangeFile(): void;
  onNext(): void;
}) {
  const missing = (['firstName', 'lastName'] as const).filter((f) => !mapping.includes(f));

  const isPhone = useIsPhone();
  function choose(column: number, field: EventGuestCsvField | null) {
    // Un champ ne vient que d'une colonne : celle qui l'avait le perd.
    onMappingChange(
      mapping.map((current, i) => (i === column ? field : current === field ? null : current)),
    );
  }

  return (
    <>
      <div className={body}>
        <div className="flex items-center gap-3 rounded-[16px] border p-3.5">
          <span className="flex size-11 items-center justify-center rounded-[12px] bg-muted text-primary">
            <FileSpreadsheet className="size-5" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-extrabold">{file.name}</p>
            <p className="text-[13.5px] text-muted-foreground">
              {plural(file.rows.length, 'ligne')} · {plural(file.headers.length, 'colonne')} ·
              séparateur {file.separator}
            </p>
          </div>
          <Button variant="ghost" className="font-bold text-primary" onClick={onChangeFile}>
            Changer de fichier
          </Button>
        </div>
        <p className="mt-4 mb-3 text-[15px]">
          <b>Associe les colonnes de ton fichier</b>{' '}
          <span className="text-muted-foreground">
            : on a deviné ce qu’on a pu, vérifie et corrige.
          </span>
        </p>
        {isPhone ? (
          // Téléphone : une carte par colonne du fichier (son titre, un exemple, le champ choisi).
          <ul aria-label="Colonnes du fichier" className="flex flex-col gap-2.5">
            {file.headers.map((header, column) => (
              <li key={column} className="rounded-[16px] border p-3.5">
                <p className="flex items-baseline justify-between gap-3">
                  <b className="font-extrabold">{header}</b>
                  <span className="min-w-0 truncate text-sm text-muted-foreground">
                    ex. {file.rows[0]?.[column]?.trim() || '—'}
                  </span>
                </p>
                <NativeSelect
                  aria-label={`Champ pour la colonne « ${header} »`}
                  value={mapping[column] ?? ''}
                  onChange={(e) =>
                    choose(column, (e.target.value || null) as EventGuestCsvField | null)
                  }
                  className="mt-2 h-11 w-full rounded-[10px] text-base font-bold"
                >
                  <option value="">Ne pas importer</option>
                  {EVENT_GUEST_CSV_FIELDS.map((field) => (
                    <option key={field} value={field}>
                      {EVENT_GUEST_CSV_FIELD_LABELS[field]}
                    </option>
                  ))}
                </NativeSelect>
              </li>
            ))}
          </ul>
        ) : (
          <div className="overflow-x-auto rounded-[16px] border">
            <table className="w-full min-w-[560px] border-collapse text-[14.5px]">
              <thead>
                <tr className="border-b bg-[#fcf6ef] text-left text-[12.5px] font-extrabold tracking-wide text-muted-foreground uppercase">
                  <th scope="col" className="px-3.5 py-2.5">
                    Colonne du fichier
                  </th>
                  <th scope="col" className="px-3.5 py-2.5">
                    Champ Wenzee
                  </th>
                  <th scope="col" className="px-3.5 py-2.5">
                    Exemple (ligne 2)
                  </th>
                </tr>
              </thead>
              <tbody>
                {file.headers.map((header, column) => (
                  <tr key={column} className="border-b last:border-b-0">
                    <th scope="row" className="px-3.5 py-2 text-left font-extrabold">
                      <span className="flex items-center justify-between gap-2">
                        {header}
                        <ArrowRight className="size-4 text-muted-foreground" aria-hidden />
                      </span>
                    </th>
                    <td className="px-3.5 py-2">
                      <NativeSelect
                        aria-label={`Champ pour la colonne « ${header} »`}
                        value={mapping[column] ?? ''}
                        onChange={(e) =>
                          choose(column, (e.target.value || null) as EventGuestCsvField | null)
                        }
                        className="h-10 min-w-56 rounded-[10px] text-sm font-bold"
                      >
                        <option value="">Ne pas importer</option>
                        {EVENT_GUEST_CSV_FIELDS.map((field) => (
                          <option key={field} value={field}>
                            {EVENT_GUEST_CSV_FIELD_LABELS[field]}
                          </option>
                        ))}
                      </NativeSelect>
                    </td>
                    <td className="max-w-56 truncate px-3.5 py-2 text-muted-foreground">
                      {file.rows[0]?.[column]?.trim() || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <div className={footer}>
        <span role={missing.length > 0 ? 'alert' : undefined}>
          {missing.length > 0
            ? `Choisis la colonne ${missing.map((f) => `« ${EVENT_GUEST_CSV_FIELD_LABELS[f]} »`).join(' et la colonne ')} : ${missing.length > 1 ? 'ils sont obligatoires' : 'il est obligatoire'}.`
            : 'Prénom et Nom sont obligatoires.'}
        </span>
        <div className="flex gap-2.5 max-md:[&>*]:flex-1">
          <Button
            variant="outline"
            className="h-11 rounded-full px-4 font-bold"
            onClick={onChangeFile}
          >
            <ArrowLeft aria-hidden />
            Retour
          </Button>
          <Button
            variant="cta"
            className="h-11 rounded-full px-5 font-bold"
            disabled={missing.length > 0}
            onClick={onNext}
          >
            Vérifier les lignes
          </Button>
        </div>
      </div>
    </>
  );
}

// ------------------------------------------------------------------ 3. Vérification

type LineFilter = 'all' | 'ready' | 'duplicate' | 'error';

const isReady = (state: EventGuestCsvLineState) => state.kind === 'add' || state.kind === 'update';
const matchesFilter = (state: EventGuestCsvLineState, filter: LineFilter) =>
  filter === 'all' ||
  (filter === 'ready'
    ? isReady(state)
    : filter === 'duplicate'
      ? state.kind === 'duplicate'
      : state.kind === 'error');

function CheckStep({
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

// ------------------------------------------------------------------ 4. Rapport

function ReportStep({
  event,
  file,
  lines,
  result,
  onClose,
}: {
  event: PlannedEvent;
  file: LoadedFile;
  lines: EventGuestCsvLine[];
  result: EventGuestImportResult;
  onClose(): void;
}) {
  const rejected = lines.filter((l) => 'errors' in l).length;
  const rejectedCsv = rejectedGuestCsvLines(file.headers, lines);
  const people = result.added.reduce((sum, g) => sum + 1 + g.companions + g.children, 0);
  const added = result.added.length;

  return (
    <>
      <div className={body}>
        <p
          role="status"
          className="flex items-center gap-2 rounded-[14px] bg-success-muted px-4 py-3 font-bold text-success"
        >
          <CircleCheck className="size-5 shrink-0" aria-hidden />
          {added > 0
            ? `${added > 1 ? `${added} invités ont été ajoutés` : '1 invité a été ajouté'} à « ${event.name} ».`
            : `Aucun nouvel invité dans « ${event.name} ».`}
          {result.updated.length > 0 &&
            ` ${result.updated.length > 1 ? `${result.updated.length} invités mis à jour` : '1 invité mis à jour'}.`}
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <ReportTile
            value={added + result.updated.length}
            tone="text-success"
            title={result.updated.length > 0 ? 'importés ou mis à jour' : 'importés'}
            hint={
              added > 0 ? `soit ${plural(people, 'personne')} avec accompagnants et enfants` : ''
            }
          />
          <ReportTile
            value={result.skipped.length}
            tone="text-warning"
            title="doublons ignorés"
            hint="déjà dans ta liste ou en double dans le fichier"
          />
          <ReportTile
            value={rejected}
            tone="text-destructive"
            title="lignes rejetées"
            hint={rejected > 0 ? 'à corriger puis réimporter' : 'aucune erreur'}
          />
        </div>
        {rejectedCsv && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[16px] border p-4">
            <div>
              <p className="font-extrabold">Corriger les lignes rejetées</p>
              <p className="text-sm text-muted-foreground">
                Télécharge-les, corrige-les et réimporte ce petit fichier.
              </p>
            </div>
            <Button
              variant="outline"
              className="h-10 rounded-full font-bold"
              onClick={() => downloadCsv('lignes-rejetees.csv', rejectedCsv)}
            >
              <Download aria-hidden />
              lignes-rejetees.csv
            </Button>
          </div>
        )}
      </div>
      <div className={cn(footer, 'justify-end')}>
        <Button variant="cta" className="h-11 rounded-full px-5 font-bold" onClick={onClose}>
          Voir ma liste
        </Button>
      </div>
    </>
  );
}

function ReportTile({
  value,
  tone,
  title,
  hint,
}: {
  value: number;
  tone: string;
  title: string;
  hint: string;
}) {
  return (
    <div className="rounded-[16px] border p-4">
      <p className={cn('text-3xl font-black tabular-nums', tone)}>{value}</p>
      <p className="font-extrabold">{title}</p>
      {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
    </div>
  );
}
