import { Redirect } from 'expo-router';
import type { ComponentProps, ReactNode } from 'react';
import { useSessionStore } from '@/stores/session';
import { homeFor, PRO_HOME } from './accountArea';
import { SignInRequired } from './SignInRequired';

/**
 * Le côté client de l'app (onglets, recherche…) : visiteurs et clients. Un prestataire connecté va sur son
 * tableau de bord (V2-1a), comme `ClientSideOnly` sur le site.
 */
export function ClientSideOnly({ children }: { children: ReactNode }) {
  const isPro = useSessionStore((s) => homeFor(s.user) === PRO_HOME);
  return isPro ? <Redirect href={PRO_HOME} /> : children;
}

/** La garde des écrans du client (demandes, événements…) : connecté, avec un compte client. */
export function ClientOnly(props: ComponentProps<typeof SignInRequired>) {
  return (
    <ClientSideOnly>
      <SignInRequired {...props} />
    </ClientSideOnly>
  );
}
