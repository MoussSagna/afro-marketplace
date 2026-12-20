import {
  ApiError,
  guessGuestCsvMapping,
  useImportEventGuests,
  type EventGuest,
  type EventGuestCsvField,
  type EventGuestCsvLine,
  type EventGuestImportDuplicates,
  type EventGuestImportResult,
  type PlannedEvent,
} from '@afro/common';
import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { CheckStep } from './import/CheckStep';
import { ColumnsStep } from './import/ColumnsStep';
import { FileStep } from './import/FileStep';
import { STEPS, type LoadedFile, type Step } from './import/ImportShared';
import { Steps } from './import/ImportSteps';
import { ReportStep } from './import/ReportStep';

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
