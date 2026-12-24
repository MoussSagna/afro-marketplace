import { GUEST_SORT_ORDER, type GuestSort } from '@afro/common';
import { Download } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { BottomSheet } from '@/components/BottomSheet';
import { Button, Chip, Heading, Text } from '@/components/ui';
import { useThemeColors } from '@/theme/useTheme';

/** « Trier et filtrer » : l'ordre de la liste, le groupe (les réponses se filtrent par les chiffres du haut) et l'export. */
export function GuestFiltersSheet({
  visible,
  onClose,
  sort,
  onSortChange,
  groups,
  group,
  onGroupChange,
  exportLabel,
  exporting,
  exportFailed,
  onExport,
}: {
  visible: boolean;
  onClose(): void;
  sort: GuestSort;
  onSortChange(sort: GuestSort): void;
  groups: readonly string[];
  /** Le groupe choisi (« » : tous). */
  group: string;
  onGroupChange(group: string): void;
  /** « Exporter les 14 invités en CSV » ; `null` : aucun invité à exporter. */
  exportLabel: string | null;
  exporting: boolean;
  exportFailed: boolean;
  onExport(): void;
}) {
  const { t } = useTranslation();
  const colors = useThemeColors();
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
      {exportLabel ? (
        <Button
          variant="outline"
          size="md"
          fullWidth
          loading={exporting}
          onPress={onExport}
          icon={<Download size={18} color={colors.primary} />}
        >
          {exportLabel}
        </Button>
      ) : null}
      {exportFailed ? (
        <Text size="sm" tone="destructive" accessibilityRole="alert">
          {t('events.guestList.exportFailedHint')}
        </Text>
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
