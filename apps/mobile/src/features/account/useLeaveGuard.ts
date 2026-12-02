import { usePreventRemove } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert } from 'react-native';

/**
 * Avertit avant de quitter un écran du compte avec des modifications non enregistrées
 * (report M-6 du site) : « Retour », geste ou bouton Android ouvrent « Quitter sans enregistrer ? ».
 * « Quitter » laisse partir (les modifications sont perdues), « Rester » garde l'écran.
 */
export function useLeaveGuard(dirty: boolean) {
  const { t } = useTranslation();
  const [leaving, setLeaving] = useState(false);
  usePreventRemove(dirty && !leaving, ({ repeat }) => {
    Alert.alert(t('account.leaveTitle'), t('account.leaveHint'), [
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
