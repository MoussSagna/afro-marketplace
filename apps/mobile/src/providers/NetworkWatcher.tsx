import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useIsOnline, watchNetwork } from '@/lib/network';
import { toast } from '@/stores/toasts';

/**
 * Suit le réseau du téléphone et le dit en un toast : « Tu es hors ligne », puis « Connexion rétablie ».
 * N'affiche rien lui-même : il est monté une fois, à la racine (app/_layout.tsx).
 */
export function NetworkWatcher() {
  const { t } = useTranslation();
  const online = useIsOnline();
  const announced = useRef(true);
  useEffect(() => watchNetwork(), []);
  useEffect(() => {
    if (announced.current === online) return;
    announced.current = online;
    if (online) toast({ title: t('common.backOnline') });
    else toast({ title: t('common.offline'), description: t('common.offlineKept'), tone: 'info' });
  }, [online, t]);
  return null;
}
