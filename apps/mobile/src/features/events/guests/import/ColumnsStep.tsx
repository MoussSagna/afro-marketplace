import { EVENT_GUEST_CSV_FIELDS, type EventGuestCsvField, type GuestCsvFile } from '@afro/common';
import { Check, ChevronDown, FileSpreadsheet } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, View } from 'react-native';
import { BottomSheet } from '@/components/BottomSheet';
import { Button, Card, Text } from '@/components/ui';
import { useThemeColors } from '@/theme/useTheme';
import { EventBottomBar } from '../../EventChrome';

type Mapping = (EventGuestCsvField | null)[];

/** Étape 2 de l'import : relier chaque colonne du fichier à une information de l'invité. */
export function ColumnsStep({
  file,
  mapping,
  onMappingChange,
  onChangeFile,
  onNext,
}: {
  file: GuestCsvFile;
  mapping: Mapping;
  onMappingChange(mapping: Mapping): void;
  onChangeFile(): void;
  onNext(): void;
}) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  /** La colonne dont on choisit le champ (`null` : panneau fermé). */
  const [choosing, setChoosing] = useState<number | null>(null);
  const missing = (['firstName', 'lastName'] as const).filter((f) => !mapping.includes(f));
  const titleOf = (column: number) =>
    file.headers[column] || t('events.guestImport.column', { number: column + 1 });
  const fieldName = (field: EventGuestCsvField | null | undefined) =>
    field ? t(`events.guestImport.fields.${field}`) : t('events.guestImport.ignore');

  function choose(column: number, field: EventGuestCsvField | null) {
    // Un champ ne vient que d'une colonne : celle qui l'avait le perd.
    onMappingChange(
      mapping.map((current, i) => (i === column ? field : current === field ? null : current)),
    );
    setChoosing(null);
  }

  return (
    <>
      <ScrollView className="flex-1" contentContainerClassName="gap-3 px-5 pb-6 pt-2">
        <Card className="flex-row items-center gap-3 p-3.5">
          <FileSpreadsheet size={24} color={colors.primary} />
          <View className="flex-1">
            <Text weight="bold" numberOfLines={1}>
              {file.name}
            </Text>
            <Text size="xs" tone="muted">
              {[
                t('events.guestImport.lines', { count: file.rows.length }),
                t('events.guestImport.columns', { count: file.headers.length }),
              ].join(' · ')}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={onChangeFile}
            className="min-h-touch justify-center active:opacity-70"
          >
            <Text size="sm" weight="bold" tone="primary">
              {t('events.guestImport.changeFile')}
            </Text>
          </Pressable>
        </Card>
        <Text size="sm" tone="muted">
          {t('events.guestImport.columnsIntro')}
        </Text>
        {file.headers.map((_, column) => {
          const example = file.rows[0]?.[column]?.trim();
          return (
            <Card key={column} className="gap-2 p-3.5">
              <View className="flex-row items-baseline justify-between gap-3">
                <Text weight="bold" className="shrink">
                  {titleOf(column)}
                </Text>
                {example ? (
                  <Text size="xs" tone="muted" numberOfLines={1} className="shrink">
                    {t('events.guestImport.example', { value: example })}
                  </Text>
                ) : null}
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('events.guestImport.fieldFor', { column: titleOf(column) })}
                accessibilityValue={{ text: fieldName(mapping[column]) }}
                onPress={() => setChoosing(column)}
                className="min-h-touch flex-row items-center justify-between gap-2 rounded-md border border-input px-3.5 active:opacity-80"
              >
                <Text weight="semibold" tone={mapping[column] ? 'default' : 'muted'}>
                  {fieldName(mapping[column])}
                </Text>
                <ChevronDown size={18} color={colors['muted-foreground']} />
              </Pressable>
            </Card>
          );
        })}
      </ScrollView>
      <EventBottomBar>
        <View className="flex-1 gap-2">
          {missing.length > 0 ? (
            <Text size="sm" tone="destructive" accessibilityRole="alert">
              {t('events.guestImport.missing', { fields: missing.map(fieldName).join(', ') })}
            </Text>
          ) : null}
          <Button size="md" fullWidth disabled={missing.length > 0} onPress={onNext}>
            {t('events.guestImport.check')}
          </Button>
        </View>
      </EventBottomBar>

      <BottomSheet
        visible={choosing !== null}
        onClose={() => setChoosing(null)}
        title={choosing !== null ? titleOf(choosing) : ''}
        closeLabel={t('events.guestList.close')}
      >
        {choosing !== null ? (
          <View>
            {[null, ...EVENT_GUEST_CSV_FIELDS].map((field) => {
              const on = (mapping[choosing] ?? null) === field;
              return (
                <Pressable
                  key={field ?? 'ignore'}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  onPress={() => choose(choosing, field)}
                  className="min-h-[48px] flex-row items-center justify-between border-b border-border active:opacity-70"
                >
                  <Text weight={on ? 'bold' : 'regular'}>{fieldName(field)}</Text>
                  {on ? <Check size={20} color={colors.primary} /> : null}
                </Pressable>
              );
            })}
          </View>
        ) : null}
      </BottomSheet>
    </>
  );
}
