import { useRouter } from 'expo-router';
import { Pencil, Trash2, type LucideIcon } from 'lucide-react-native';
import { forwardRef, useImperativeHandle, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { AppBottomSheet, type AppBottomSheetRef } from '@/components/AppBottomSheet';
import { Text } from '@/components/ui';
import { useThemeColors } from '@/theme/useTheme';

/** Le menu « ⋮ » d'un événement (« Mon événement » et cartes de « Mes événements ») : Modifier, Supprimer. */
export const EventOptionsSheet = forwardRef<
  AppBottomSheetRef,
  { eventId: string; onDelete(): void }
>(function EventOptionsSheet({ eventId, onDelete }, ref) {
  const { t } = useTranslation();
  const router = useRouter();
  const sheet = useRef<AppBottomSheetRef>(null);
  useImperativeHandle(ref, () => ({
    present: () => sheet.current?.present(),
    dismiss: () => sheet.current?.dismiss(),
  }));
  return (
    <AppBottomSheet ref={sheet} title={t('events.detail.options')} variant="settings" fitContent>
      <View className="px-3">
        <OptionRow
          icon={Pencil}
          label={t('events.detail.edit')}
          onPress={() => {
            sheet.current?.dismiss();
            router.push({ pathname: '/evenements/[eventId]/modifier', params: { eventId } });
          }}
        />
        <OptionRow
          icon={Trash2}
          label={t('events.detail.delete')}
          danger
          onPress={() => {
            sheet.current?.dismiss();
            onDelete();
          }}
        />
      </View>
    </AppBottomSheet>
  );
});

function OptionRow({
  icon: Icon,
  label,
  danger = false,
  onPress,
}: {
  icon: LucideIcon;
  label: string;
  danger?: boolean;
  onPress(): void;
}) {
  const colors = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className="min-h-[52px] flex-row items-center gap-3 rounded-xl px-3 active:bg-muted"
    >
      <Icon size={20} color={danger ? colors.destructive : colors.foreground} />
      <Text weight="semibold" tone={danger ? 'destructive' : 'default'}>
        {label}
      </Text>
    </Pressable>
  );
}
