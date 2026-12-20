import {
  EVENT_GUEST_CSV_FIELDS,
  EVENT_GUEST_CSV_FIELD_LABELS,
  type EventGuestCsvField,
} from '@afro/common';
import { ArrowLeft, ArrowRight, FileSpreadsheet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { NativeSelect } from '@/components/ui/native-select';
import { useIsPhone } from '@/hooks/useIsPhone';
import { plural } from '../../../lib/eventDisplay';
import { type LoadedFile, body, footer } from './ImportShared';

/* Étape 2 de l'import CSV des invités (`GuestImportDialog`) : relier les colonnes du fichier aux champs. */

export function ColumnsStep({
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
