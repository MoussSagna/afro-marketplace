import { usePreventRemove } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert } from 'react-native';

/**
 * Avertit avant de quitter un écran avec des modifications non enregistrées (report M-6 du site) : « Retour », geste ou bouton Android ouvrent « Quitter sans enregistrer ? ».
 * « Quitter » laisse partir (les modifications sont perdues), « Rester » garde l'écran.
 * `texts` : un autre titre et une autre phrase (ex. « Quitter la création ? » d'un événement).
 */
export function useLeaveGuard(dirty: boolean, texts?: { title: string; hint: string }) {
  const { t } = useTranslation();
  const [leaving, setLeaving] = useState(false);
  usePreventRemove(dirty && !leaving, ({ repeat }) => {
    Alert.alert(texts?.title ?? t('account.leaveTitle'), texts?.hint ?? t('account.leaveHint'), [
      { text: t('account.leaveStay'), style: 'cancel' },
      {
        text: t('account.leaveDiscard'),
        style: 'destructive',
        onPress: () => {
          setLeaving(true);
          repeat();
        },
      },
    ]);
  });
}
