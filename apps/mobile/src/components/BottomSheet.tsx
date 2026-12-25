import { useEffect, useRef, useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { AppBottomSheet, type AppBottomSheetRef } from './AppBottomSheet';

type BottomSheetProps = {
  visible: boolean;
  /** Le panneau a été fermé par la croix, un glissement, le fond ou le bouton « retour » d'Android. */
  onClose?(): void;
  title: string;
  /** Lu par VoiceOver sur la croix. */
  closeLabel?: string;
  /** Ce qui reste collé en bas du panneau (le bouton principal). */
  footer?: ReactNode;
  /** Impossible à fermer à la main (voir `AppBottomSheet`) : l'écran ferme avec `visible`. */
  locked?: boolean;
  children: ReactNode;
};

/**
 * Le panneau du bas de l'app (`AppBottomSheet`, celui de « Langue »), piloté par `visible` plutôt que par une ref :
 * pratique quand l'ouverture dépend d'un état (l'invité choisi, une demande à décliner…).
 * Le contenu n'est monté que pendant l'ouverture : il repart à neuf à chaque fois.
 */
export function BottomSheet({
  visible,
  onClose,
  title,
  closeLabel,
  footer,
  locked,
  children,
}: BottomSheetProps) {
  const sheet = useRef<AppBottomSheetRef>(null);
  /** Fermer un panneau déjà fermé empêcherait @gorhom/bottom-sheet de le rouvrir. */
  const presented = useRef(false);
  // Pendant la fermeture, on garde le dernier contenu : l'écran l'a souvent déjà vidé (plus d'invité choisi).
  const [shown, setShown] = useState({ title, footer, children });
  if (
    visible &&
    (shown.title !== title || shown.footer !== footer || shown.children !== children)
  ) {
    setShown({ title, footer, children });
  }

  useEffect(() => {
    if (visible) {
      presented.current = true;
      sheet.current?.present();
    } else if (presented.current) {
      sheet.current?.dismiss();
    }
  }, [visible]);

  return (
    <AppBottomSheet
      ref={sheet}
      variant="settings"
      fitContent
      title={shown.title}
      closeLabel={closeLabel}
      footer={shown.footer}
      locked={locked}
      onDismiss={() => {
        presented.current = false;
        // Fermé par l'écran lui-même (`visible` déjà faux) : il n'y a rien à lui dire.
        if (visible) onClose?.();
      }}
    >
      <View className="gap-4 px-5 pt-1">{shown.children}</View>
    </AppBottomSheet>
  );
}
