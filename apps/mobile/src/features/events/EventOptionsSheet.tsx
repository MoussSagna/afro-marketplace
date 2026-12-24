import { useRouter } from 'expo-router';
import { Pencil, Trash2 } from 'lucide-react-native';
import { forwardRef, useImperativeHandle, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { AppBottomSheet, type AppBottomSheetRef } from '@/components/AppBottomSheet';
import { SheetOptionRow } from '@/components/SheetOptionRow';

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
        <SheetOptionRow
          icon={Pencil}
          label={t('events.detail.edit')}
          onPress={() => {
            sheet.current?.dismiss();
            router.push({ pathname: '/evenements/[eventId]/modifier', params: { eventId } });
          }}
        />
        <SheetOptionRow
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
