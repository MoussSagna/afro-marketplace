import { EVENT_GUEST_IMPORT_MAX, eventGuestCsvTemplate } from '@afro/common';
import { Download, FileSpreadsheet, FolderOpen, Loader2 } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { downloadCsv } from '@/lib/downloadCsv';
import { cn } from '@/lib/utils';
import { type LoadedFile, body, loadFile } from './ImportShared';

/* Étape 1 de l'import CSV des invités (`GuestImportDialog`) : choisir le fichier. */

export function FileStep({ onFile }: { onFile(file: LoadedFile): void }) {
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
