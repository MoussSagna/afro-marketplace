import {
  guestPartySize,
  rejectedGuestCsvLines,
  type EventGuestCsvLine,
  type EventGuestImportResult,
  type PlannedEvent,
} from '@afro/common';
import { CircleCheck, Download } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { Button, Card, Text } from '@/components/ui';
import { useThemeColors } from '@/theme/useTheme';
import { EventBottomBar } from '../../EventChrome';
import { ShareCsvButton } from './ShareCsvButton';

/** Étape 4 de l'import : le bilan, et les lignes rejetées à récupérer pour les corriger. */
export function ReportStep({
  event,
  headers,
  lines,
  result,
  onClose,
}: {
  event: PlannedEvent;
  headers: string[];
  lines: EventGuestCsvLine[];
  result: EventGuestImportResult;
  onClose(): void;
}) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const added = result.added.length;
  const people = result.added.reduce((sum, guest) => sum + guestPartySize(guest), 0);
  const rejected = lines.filter((line) => 'errors' in line).length;
  const rejectedCsv = rejectedGuestCsvLines(headers, lines);
  const figures = [
    { label: t('events.guestImport.updated'), value: result.updated.length },
    { label: t('events.guestImport.skipped'), value: result.skipped.length },
    { label: t('events.guestImport.rejected'), value: rejected },
  ];

  return (
    <>
      <ScrollView className="flex-1" contentContainerClassName="gap-4 px-5 pb-6 pt-2">
        <View
          accessible
          accessibilityLiveRegion="polite"
          className="flex-row items-center gap-3 rounded-xl bg-success-muted p-4"
        >
          <CircleCheck size={24} color={colors.success} />
          <View className="flex-1">
            <Text weight="bold" className="text-success">
              {added > 0
                ? t('events.guestImport.done', { count: added, event: event.name })
                : t('events.guestImport.doneNone', { event: event.name })}
            </Text>
            {people > added ? (
              <Text size="sm" className="text-success">
                {t('events.guestImport.people', { count: people })}
              </Text>
            ) : null}
          </View>
        </View>
        <Card className="px-4">
          {figures.map(({ label, value }, index) => (
            <View
              key={label}
              accessible
              accessibilityLabel={`${label} : ${value}`}
              className={
                index > 0
                  ? 'min-h-[48px] flex-row items-center justify-between border-t border-border'
                  : 'min-h-[48px] flex-row items-center justify-between'
              }
            >
              <Text>{label}</Text>
              <Text weight="bold">{value}</Text>
            </View>
          ))}
        </Card>
        {rejectedCsv ? (
          <Card className="gap-1.5 p-4">
            <Text size="sm" tone="muted">
              {t('events.guestImport.rejectedHint')}
            </Text>
            <ShareCsvButton
              fileName={t('events.guestImport.rejectedFile')}
              content={rejectedCsv}
              icon={<Download size={18} color={colors.primary} />}
            >
              {t('events.guestImport.rejectedExport')}
            </ShareCsvButton>
          </Card>
        ) : null}
      </ScrollView>
      <EventBottomBar>
        <View className="flex-1">
          <Button size="md" fullWidth onPress={onClose}>
            {t('events.guestImport.seeList')}
          </Button>
        </View>
      </EventBottomBar>
    </>
  );
}
