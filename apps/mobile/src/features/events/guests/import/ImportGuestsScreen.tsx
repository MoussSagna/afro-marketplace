import {
  guessGuestCsvMapping,
  useEvent,
  useEventGuests,
  useImportEventGuests,
  type EventGuest,
  type EventGuestCsvField,
  type EventGuestCsvLine,
  type EventGuestImportDuplicates,
  type EventGuestImportResult,
  type GuestCsvFile,
  type PlannedEvent,
} from '@afro/common';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { QueryState } from '@/components/QueryState';
import { useErrorText } from '@/i18n/useErrorText';
import { useHardwareBack } from '@/lib/useHardwareBack';
import { EventHeader } from '../../EventChrome';
import { CheckStep } from './CheckStep';
import { ColumnsStep } from './ColumnsStep';
import { FileStep } from './FileStep';
import { ReportStep } from './ReportStep';

const STEPS = ['file', 'columns', 'check', 'report'] as const;
type Step = (typeof STEPS)[number];

/**
 * Importer des invités depuis un fichier CSV (/evenements/:id/importer), en 4 étapes comme sur le site : le fichier,
 * les colonnes (devinées, corrigeables), la vérification ligne par ligne et le bilan. Rien n'est ajouté avant le
 * bouton « Importer » ; l'import est alors tout ou rien.
 */
export function ImportGuestsScreen() {
  const { eventId = '' } = useLocalSearchParams<{ eventId: string }>();
  const { t } = useTranslation();
  const event = useEvent(eventId);
  const guests = useEventGuests(eventId);
  if (event.data && guests.data) {
    return <ImportFlow event={event.data.event} guests={guests.data} />;
  }
  return (
    <ImportLayout eventId={eventId}>
      <QueryState
        isPending={event.isPending || guests.isPending}
        isError={event.isError || guests.isError}
        onRetry={() => {
          void event.refetch();
          void guests.refetch();
        }}
        loadingLabel={t('events.guestList.loading')}
      >
        {null}
      </QueryState>
    </ImportLayout>
  );
}

function ImportLayout({
  eventId,
  subtitle,
  onBack,
  children,
}: {
  eventId: string;
  subtitle?: string;
  onBack?(): void;
  children: React.ReactNode;
}) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  return (
    <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
      <EventHeader
        title={t('events.guestImport.title')}
        subtitle={subtitle}
        fallback={{ pathname: '/evenements/[eventId]', params: { eventId } }}
        onBack={onBack}
      />
      {children}
    </View>
  );
}

function ImportFlow({ event, guests }: { event: PlannedEvent; guests: EventGuest[] }) {
  const { t } = useTranslation();
  const { apiError } = useErrorText();
  const router = useRouter();
  const [step, setStep] = useState<Step>('file');
  const [file, setFile] = useState<GuestCsvFile | null>(null);
  const [mapping, setMapping] = useState<(EventGuestCsvField | null)[]>([]);
  const [duplicates, setDuplicates] = useState<EventGuestImportDuplicates>('skip');
  const [report, setReport] = useState<{
    result: EventGuestImportResult;
    lines: EventGuestCsvLine[];
  } | null>(null);
  const importGuests = useImportEventGuests(event.id);

  // « Retour » revient à l'étape d'avant ; au début et au bilan, il quitte l'écran.
  const canStepBack = step === 'columns' || step === 'check';
  const stepBack = useCallback(
    () => setStep((current) => (current === 'check' ? 'columns' : 'file')),
    [],
  );
  useHardwareBack(canStepBack, stepBack);

  function takeFile(opened: GuestCsvFile) {
    setFile(opened);
    setMapping(guessGuestCsvMapping(opened.headers));
    setStep('columns');
  }

  return (
    <ImportLayout
      eventId={event.id}
      subtitle={t('events.guestImport.step', {
        step: STEPS.indexOf(step) + 1,
        total: STEPS.length,
        name: t(`events.guestImport.steps.${step}`),
      })}
      onBack={canStepBack ? stepBack : undefined}
    >
      {step === 'file' ? <FileStep onFile={takeFile} /> : null}
      {step === 'columns' && file ? (
        <ColumnsStep
          file={file}
          mapping={mapping}
          onMappingChange={setMapping}
          onChangeFile={() => setStep('file')}
          onNext={() => {
            importGuests.reset();
            setStep('check');
          }}
        />
      ) : null}
      {step === 'check' && file ? (
        <CheckStep
          file={file}
          mapping={mapping}
          guests={guests}
          duplicates={duplicates}
          onDuplicatesChange={setDuplicates}
          pending={importGuests.isPending}
          error={
            importGuests.isError
              ? t('events.guestImport.failed', { reason: apiError(importGuests.error) })
              : null
          }
          onImport={(rows, lines) =>
            importGuests.mutate(
              { guests: rows, duplicates },
              {
                onSuccess: (result) => {
                  setReport({ result, lines });
                  setStep('report');
                },
              },
            )
          }
        />
      ) : null}
      {step === 'report' && file && report ? (
        <ReportStep
          event={event}
          headers={file.headers}
          lines={report.lines}
          result={report.result}
          onClose={() =>
            router.canGoBack()
              ? router.back()
              : router.replace({ pathname: '/evenements/[eventId]', params: { eventId: event.id } })
          }
        />
      ) : null}
    </ImportLayout>
  );
}
