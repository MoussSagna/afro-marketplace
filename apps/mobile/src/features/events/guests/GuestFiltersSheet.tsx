import { GUEST_SORT_ORDER, type GuestSort } from '@afro/common';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { BottomSheet } from '@/components/BottomSheet';
import { Button, Chip, Heading } from '@/components/ui';

/** « Trier et filtrer » : l'ordre de la liste et le groupe (les réponses se filtrent par les chiffres du haut). */
export function GuestFiltersSheet({
  visible,
  onClose,
  sort,
  onSortChange,
  groups,
  group,
  onGroupChange,
}: {
  visible: boolean;
  onClose(): void;
  sort: GuestSort;
  onSortChange(sort: GuestSort): void;
  groups: readonly string[];
  /** Le groupe choisi (« » : tous). */
  group: string;
  onGroupChange(group: string): void;
}) {
  const { t } = useTranslation();
  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title={t('events.guestList.sortAndFilter')}
      closeLabel={t('events.guestList.close')}
      footer={
        <Button fullWidth onPress={onClose}>
          {t('events.guestList.seeList')}
        </Button>
      }
    >
      <Choices title={t('events.guestList.sortBy')}>
        {GUEST_SORT_ORDER.map((id) => (
          <Chip
            key={id}
            className="min-h-touch"
            selected={sort === id}
            onPress={() => onSortChange(id)}
          >
            {t(`events.guestList.sorts.${id}`)}
          </Chip>
        ))}
      </Choices>
      {groups.length > 0 ? (
        <Choices title={t('events.guestList.group')}>
          {['', ...groups].map((name) => (
            <Chip
              key={name}
              className="min-h-touch"
              selected={group === name}
              onPress={() => onGroupChange(name)}
            >
              {name || t('events.guestList.allGroups')}
            </Chip>
          ))}
        </Choices>
      ) : null}
    </BottomSheet>
  );
}

function Choices({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="gap-2.5">
      <Heading level={3}>{title}</Heading>
      <View className="flex-row flex-wrap gap-2">{children}</View>
    </View>
  );
}
