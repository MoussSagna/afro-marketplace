import {
  REQUEST_DATE_FILTERS,
  REQUEST_SORTS,
  type RequestDateFilter,
  type RequestSort,
} from '@afro/common';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { BottomSheet } from '@/components/BottomSheet';
import { Button, Heading, Text } from '@/components/ui';
import { cn } from '@/lib/cn';

/** « Filtrer et trier » : la date de l'événement et l'ordre. Rien ne change avant « Voir N demandes ». */
export function RequestFiltersSheet({
  visible,
  onClose,
  dateFilter,
  sort,
  defaultSort,
  countWith,
  onApply,
}: {
  visible: boolean;
  onClose(): void;
  dateFilter: RequestDateFilter;
  sort: RequestSort;
  defaultSort: RequestSort;
  /** Le nombre de demandes de l'onglet avec ce filtre de date. */
  countWith(dateFilter: RequestDateFilter): number;
  onApply(dateFilter: RequestDateFilter, sort: RequestSort): void;
}) {
  const { t } = useTranslation();
  const [draftDate, setDraftDate] = useState(dateFilter);
  const [draftSort, setDraftSort] = useState(sort);
  // À chaque ouverture, le panneau repart des choix en cours.
  const [wasVisible, setWasVisible] = useState(visible);
  if (visible !== wasVisible) {
    setWasVisible(visible);
    if (visible) {
      setDraftDate(dateFilter);
      setDraftSort(sort);
    }
  }
  const changed = draftDate !== 'all' || draftSort !== defaultSort;

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title={t('proRequests.filters')}
      closeLabel={t('proRequests.close')}
      footer={
        <View className="flex-row gap-2">
          {changed ? (
            <Button
              variant="ghost"
              onPress={() => {
                setDraftDate('all');
                setDraftSort(defaultSort);
              }}
            >
              {t('proRequests.reset')}
            </Button>
          ) : null}
          <Button className="flex-1 px-2" onPress={() => onApply(draftDate, draftSort)}>
            {t('proRequests.see', { count: countWith(draftDate) })}
          </Button>
        </View>
      }
    >
      <Choices<RequestDateFilter>
        title={t('proRequests.dateLabel')}
        options={REQUEST_DATE_FILTERS}
        labelOf={(id) => t(`proRequests.dates.${id}`)}
        value={draftDate}
        onChange={setDraftDate}
      />
      <Choices<RequestSort>
        title={t('proRequests.sortLabel')}
        options={REQUEST_SORTS}
        labelOf={(id) => t(`proRequests.sorts.${id}`)}
        value={draftSort}
        onChange={setDraftSort}
      />
    </BottomSheet>
  );
}

function Choices<T extends string>({
  title,
  options,
  labelOf,
  value,
  onChange,
}: {
  title: string;
  options: readonly T[];
  labelOf(option: T): string;
  value: T;
  onChange(value: T): void;
}) {
  return (
    <View className="gap-2">
      <Heading level={3}>{title}</Heading>
      <View accessibilityRole="radiogroup" accessibilityLabel={title} className="gap-1.5">
        {options.map((id) => {
          const on = id === value;
          const label = labelOf(id);
          return (
            <Pressable
              key={id}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              accessibilityLabel={label}
              onPress={() => onChange(id)}
              className={cn(
                'min-h-touch flex-row items-center justify-between rounded-2xl border-[1.5px] bg-card px-3.5 py-2.5 active:opacity-80',
                on ? 'border-primary' : 'border-border',
              )}
            >
              <Text size="sm" weight="semibold" className="shrink">
                {label}
              </Text>
              <View
                className={cn(
                  'h-5 w-5 items-center justify-center rounded-full border-2',
                  on ? 'border-primary' : 'border-input',
                )}
              >
                {on ? <View className="h-2.5 w-2.5 rounded-full bg-primary" /> : null}
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
