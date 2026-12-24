import { CLIENT_TABS, tabLabelKey } from '@afro/common';
import { Tabs, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { GlassTabBar } from './GlassTabBar';
import { useUnreadMessages } from './useUnreadMessages';
import { ClientSideOnly } from '@/features/auth/ClientOnly';
import { useAuthFlowStore } from '@/features/auth/authFlowStore';
import { useSessionStore } from '@/stores/session';
import { useThemeColors } from '@/theme/useTheme';

/**
 * Les 5 onglets du client : Recherche, Favoris, Événements, Messages, Profil (l'écran « Compte »).
 * Depuis le 27/11/2026 : plus d'onglet Accueil (la Recherche est l'écran d'ouverture), et « Mes demandes »
 * s'ouvre depuis Profil (app/demandes.tsx, par-dessus les onglets). Chaque onglet est un fichier de app/(tabs)/.
 * Les parenthèses de « (tabs) » ne changent pas l'adresse : la Recherche est « / » (fichier index).
 * La barre est la nôtre (GlassTabBar) : en verre, flottante, rétractable au défilement.
 * Déconnecté, le dernier onglet s'appelle « Connexion » (`tabLabelKey`, partagé avec le site) et le toucher
 * ouvre la connexion (écran Bienvenue), puis revient sur Profil.
 * Un prestataire connecté n'a pas ces onglets : il va sur les siens (/pro).
 */
export function ClientTabsLayout() {
  return (
    <ClientSideOnly>
      <ClientTabs />
    </ClientSideOnly>
  );
}

function ClientTabs() {
  const colors = useThemeColors();
  const unread = useUnreadMessages('client');
  const { t } = useTranslation();
  const isSignedIn = useSessionStore((s) => s.user !== null);
  const startAuth = useAuthFlowStore((s) => s.startAuth);
  const router = useRouter();
  return (
    <Tabs
      tabBar={(props) => <GlassTabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.background } }}
    >
      {/* L'ordre et les libellés viennent de `CLIENT_TABS` (@afro/common), partagé avec le site. */}
      {CLIENT_TABS.map((tab) =>
        tab.route === 'messages' ? (
          <Tabs.Screen
            key={tab.route}
            name={tab.route}
            options={{
              title: t(`tabs.${tabLabelKey(tab, isSignedIn)}`),
              tabBarBadge: unread > 0 ? unread : undefined,
              tabBarAccessibilityLabel:
                unread > 0 ? t('tabs.unread', { count: unread }) : t('tabs.messages'),
            }}
          />
        ) : (
          <Tabs.Screen
            key={tab.route}
            name={tab.route}
            options={{ title: t(`tabs.${tabLabelKey(tab, isSignedIn)}`) }}
            listeners={
              tab.route === 'compte' && !isSignedIn
                ? {
                    // « Connexion » : l'écran de connexion directement, puis retour sur Profil.
                    tabPress: (event) => {
                      event.preventDefault();
                      startAuth('/compte');
                      router.push('/bienvenue');
                    },
                  }
                : undefined
            }
          />
        ),
      )}
    </Tabs>
  );
}
