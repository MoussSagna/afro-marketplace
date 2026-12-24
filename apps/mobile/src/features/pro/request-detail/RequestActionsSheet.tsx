import { FilePlus2, MessageCircle, X } from 'lucide-react-native';
import { forwardRef, useImperativeHandle, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { AppBottomSheet, type AppBottomSheetRef } from '@/components/AppBottomSheet';
import { SheetOptionRow } from '@/components/SheetOptionRow';

type RequestActionsSheetProps = {
  talkLabel: string;
  onTalk(): void;
  quoteLabel: string;
  /** Absent : la demande n'accepte plus de devis. */
  onQuote?(): void;
  /** Absent : la demande n'est plus à traiter. */
  onDecline?(): void;
};

/** Le menu « ⋯ » d'une demande reçue : la conversation, le devis, « Refuser la demande ». */
export const RequestActionsSheet = forwardRef<AppBottomSheetRef, RequestActionsSheetProps>(
  function RequestActionsSheet({ talkLabel, onTalk, quoteLabel, onQuote, onDecline }, ref) {
    const { t } = useTranslation();
    const sheet = useRef<AppBottomSheetRef>(null);
    useImperativeHandle(ref, () => ({
      present: () => sheet.current?.present(),
      dismiss: () => sheet.current?.dismiss(),
    }));
    const closeThen = (action: () => void) => () => {
      sheet.current?.dismiss();
      action();
    };
    return (
      <AppBottomSheet
        ref={sheet}
        title={t('proRequests.moreActions')}
        variant="settings"
        fitContent
      >
        <View className="px-3">
          <SheetOptionRow icon={MessageCircle} label={talkLabel} onPress={closeThen(onTalk)} />
          {onQuote ? (
            <SheetOptionRow icon={FilePlus2} label={quoteLabel} onPress={closeThen(onQuote)} />
          ) : null}
          {onDecline ? (
            <SheetOptionRow
              icon={X}
              label={t('proRequests.refuse')}
              danger
              onPress={closeThen(onDecline)}
            />
          ) : null}
        </View>
      </AppBottomSheet>
    );
  },
);
