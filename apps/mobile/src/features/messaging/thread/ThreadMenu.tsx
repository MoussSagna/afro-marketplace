import { Archive, ArchiveRestore, EllipsisVertical, FileText, Mail } from 'lucide-react-native';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { AppBottomSheet, type AppBottomSheetRef } from '@/components/AppBottomSheet';
import { SheetOptionRow } from '@/components/SheetOptionRow';
import { useThemeColors } from '@/theme/useTheme';

/** « ⋮ » d'une conversation du prestataire : voir la demande, marquer comme non lue, archiver. */
export function ThreadMenu({
  archived,
  disabled,
  onSeeRequest,
  onUnread,
  onArchive,
}: {
  archived: boolean;
  /** Une action est déjà en cours. */
  disabled: boolean;
  /** Absent tant que la demande charge. */
  onSeeRequest?(): void;
  onUnread(): void;
  /** Archive, ou désarchive si elle l'est déjà. */
  onArchive(): void;
}) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const sheet = useRef<AppBottomSheetRef>(null);
  const closeThen = (action: () => void) => () => {
    sheet.current?.dismiss();
    action();
  };
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('messages.threadOptions')}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={() => sheet.current?.present()}
        className="min-h-touch min-w-touch items-center justify-center rounded-full border border-border bg-card active:opacity-80"
      >
        <EllipsisVertical size={20} color={colors.foreground} />
      </Pressable>
      <AppBottomSheet ref={sheet} title={t('messages.threadOptions')} variant="settings" fitContent>
        <View className="px-3">
          {onSeeRequest ? (
            <SheetOptionRow
              icon={FileText}
              label={t('messages.seeRequest')}
              onPress={closeThen(onSeeRequest)}
            />
          ) : null}
          <SheetOptionRow
            icon={Mail}
            label={t('messages.markUnread')}
            onPress={closeThen(onUnread)}
          />
          <SheetOptionRow
            icon={archived ? ArchiveRestore : Archive}
            label={t(archived ? 'messages.selection.unarchive' : 'messages.selection.archive')}
            onPress={closeThen(onArchive)}
          />
        </View>
      </AppBottomSheet>
    </>
  );
}
