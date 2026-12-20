import {
  rejectedGuestCsvLines,
  type EventGuestCsvLine,
  type EventGuestImportResult,
  type PlannedEvent,
} from '@afro/common';
import { CircleCheck, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { downloadCsv } from '@/lib/downloadCsv';
import { cn } from '@/lib/utils';
import { plural } from '../../../lib/eventDisplay';
import { body, footer, type LoadedFile } from './ImportShared';

/* Étape 4 de l'import CSV des invités (`GuestImportDialog`) : le rapport. */

export function ReportStep({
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
