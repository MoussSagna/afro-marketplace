import { onlineManager, useQueryClient } from '@tanstack/react-query';
import { addNetworkStateListener, getNetworkStateAsync, NetworkStateType } from 'expo-network';
import type { NetworkState } from 'expo-network';
import { useSyncExternalStore } from 'react';
import { AppState } from 'react-native';

/**
 * Le téléphone a-t-il un réseau ? Dans le doute (type inconnu, info absente) : oui. Se croire hors ligne à tort
 * bloquerait les chargements, alors qu'un vrai problème de réseau finit de toute façon en erreur.
 */
export function isOnline({ isConnected, type }: NetworkState): boolean {
  return isConnected !== false || type === NetworkStateType.UNKNOWN;
}

/**
 * Prévient TanStack Query (`onlineManager`) quand le réseau part ou revient : sur le web il le sait tout seul,
 * pas sur un téléphone. Hors ligne, les chargements attendent ; au retour, ils reprennent sans rien toucher.
 * Relit aussi l'état quand l'app revient à l'écran : endormie, elle a pu rater un changement.
 */
export function watchNetwork(): () => void {
  const update = (state: NetworkState) => onlineManager.setOnline(isOnline(state));
  // Une lecture impossible ne change rien : on garde le dernier état connu.
  const read = () => void getNetworkStateAsync().then(update, () => {});
  read();
  const network = addNetworkStateListener(update);
  const app = AppState.addEventListener('change', (state) => {
    if (state === 'active') read();
  });
  return () => {
    network.remove();
    app.remove();
  };
}

export function useIsOnline(): boolean {
  return useSyncExternalStore(
    (onChange) => onlineManager.subscribe(onChange),
    () => onlineManager.isOnline(),
  );
}

/**
 * Vrai quand un premier chargement attend le réseau : l'écran dit « hors ligne » au lieu de tourner sans fin.
 * Jamais avec les données de démo, qui sont dans le téléphone (`networkMode: 'always'`, voir queryClient.ts).
 */
export function useWaitsForNetwork(): boolean {
  const online = useIsOnline();
  const { queries } = useQueryClient().getDefaultOptions();
  return !online && queries?.networkMode !== 'always';
}
