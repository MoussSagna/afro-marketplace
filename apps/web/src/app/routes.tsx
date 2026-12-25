import type { Side } from '@afro/common';
import type { RouteObject } from 'react-router';
import { ClientSideOnly, RequireAuth, VisitorOnly } from '@/features/auth/components/RequireAuth';
import { SIGN_IN_REASONS, SignInRequired } from '@/features/auth/components/SignInRequired';
import { AdminLayout } from './layouts/AdminLayout';
import { EventsLayout } from './layouts/EventsLayout';
import { ClientLayout } from './layouts/ClientLayout';
import { ProLayout } from './layouts/ProLayout';
import { PublicLayout } from './layouts/PublicLayout';
import { ErrorPage } from './ErrorPage';
import { RootRoute } from './RootRoute';

/**
 * Les pages « demandes » et « messages », communes aux espaces client et pro :
 * le même composant, avec le côté (`side`) en paramètre.
 */
const spacePages = (side: Side): RouteObject[] => [
  {
    path: 'demandes',
    lazy: async () => {
      // Le prestataire a sa propre liste (onglets, recherche, tableau : refonte du 15/12/2026).
      if (side === 'provider') {
        const { ProRequestsPage } = await import('@/features/quote-requests/pages/ProRequestsPage');
        return { element: <ProRequestsPage /> };
      }
      const { RequestsPage } = await import('@/features/quote-requests/pages/RequestsPage');
      return { element: <RequestsPage /> };
    },
  },
  {
    path: 'demandes/:id',
    lazy: async () => {
      // Le prestataire a son propre détail (refonte du 15/12/2026).
      if (side === 'provider') {
        const { ProRequestDetailPage } =
          await import('@/features/quote-requests/pages/ProRequestDetailPage');
        return { element: <ProRequestDetailPage /> };
      }
      const { RequestDetailPage } =
        await import('@/features/quote-requests/pages/RequestDetailPage');
      return { element: <RequestDetailPage /> };
    },
  },
  ...['messages', 'messages/:conversationId'].map((path) => ({
    path,
    lazy: async () => {
      const { MessagesPage } = await import('@/features/messaging/pages/MessagesPage');
      return { element: <MessagesPage side={side} /> };
    },
  })),
];

/**
 * Toutes les routes de l'application.
 *
 * - Les vraies pages sont chargées à la demande (lazy) : leur code n'est
 *   téléchargé que quand on les visite.
 * - Les espaces client, pro et admin sont protégés par <RequireAuth>,
 *   placé AU-DESSUS de leur gabarit : la garde s'applique à toutes leurs pages.
 */
export const routes: RouteObject[] = [
  {
    // Affiché pendant le tout premier chargement d'une page « lazy ».
    HydrateFallback: () => null,
    // Défilement entre les pages : en haut pour une nouvelle page, gardé pour un filtre.
    Component: RootRoute,
    // Une page qui plante. Pas « lazy » : elle doit s'afficher même si le téléchargement d'une page échoue.
    ErrorBoundary: ErrorPage,
    children: [
      {
        // Connexion, inscription, mot de passe oublié : écran partagé photo | formulaire,
        // sans navbar ni pied de page (le logo ramène à l'accueil).
        lazy: async () => ({
          Component: (await import('@/features/auth/components/AuthLayout')).AuthLayout,
        }),
        children: [
          {
            path: 'connexion',
            lazy: async () => ({
              Component: (await import('@/features/auth/pages/LoginPage')).LoginPage,
            }),
          },
          {
            // S12 : le retour de Google (code échangé contre une session).
            path: 'connexion/google',
            lazy: async () => ({
              Component: (await import('@/features/auth/pages/GoogleCallbackPage'))
                .GoogleCallbackPage,
            }),
          },
          {
            path: 'inscription',
            lazy: async () => ({
              Component: (await import('@/features/auth/pages/SignUpPage')).SignUpPage,
            }),
          },
          {
            path: 'mot-de-passe-oublie',
            lazy: async () => ({
              Component: (await import('@/features/auth/pages/ForgotPasswordPage'))
                .ForgotPasswordPage,
            }),
          },
        ],
      },
      {
        element: <PublicLayout />,
        children: [
          {
            // V2-1a : le côté client public (accueil, recherche, catégories, favoris). Visiteurs et
            // clients oui ; un prestataire connecté est renvoyé sur son tableau de bord (/pro).
            element: <ClientSideOnly />,
            children: [
              {
                index: true,
                lazy: async () => ({
                  Component: (await import('@/features/search/pages/HomePage')).HomePage,
                }),
              },
              {
                path: 'recherche',
                lazy: async () => ({
                  Component: (await import('@/features/search/pages/SearchPage')).SearchPage,
                }),
              },
              {
                path: 'categories/:slug',
                lazy: async () => ({
                  Component: (await import('@/features/search/pages/CategoryPage')).CategoryPage,
                }),
              },
              {
                // Les prestataires mis en favori (cœur des cartes) : pas besoin d'être connecté.
                path: 'favoris',
                lazy: async () => ({
                  Component: (await import('@/features/favorites/pages/FavoritesPage'))
                    .FavoritesPage,
                }),
              },
            ],
          },
          {
            path: 'deconnexion',
            lazy: async () => ({
              Component: (await import('@/features/auth/pages/LogoutPage')).LogoutPage,
            }),
          },
          {
            path: 'prestataires/:slug',
            lazy: async () => ({
              Component: (await import('@/features/provider-profile/pages/ProviderProfilePage'))
                .ProviderProfilePage,
            }),
          },
          {
            // C1 : il faut être connecté (compte client) pour demander un devis (retour ici après la connexion).
            element: <RequireAuth area="client" />,
            children: [
              {
                path: 'prestataires/:slug/demande',
                lazy: async () => ({
                  Component: (await import('@/features/quote-requests/pages/QuoteRequestPage'))
                    .QuoteRequestPage,
                }),
              },
            ],
          },
          {
            // Pour les visiteurs : un compte connecté retourne dans son espace (V2-1a).
            element: <VisitorOnly />,
            children: [
              {
                path: 'devenir-prestataire',
                lazy: async () => ({
                  Component: (
                    await import('@/features/provider-onboarding/pages/BecomeProviderPage')
                  ).BecomeProviderPage,
                }),
              },
            ],
          },
          {
            path: 'comment-ca-marche',
            lazy: async () => ({
              Component: (await import('@/features/static/pages/HowItWorksPage')).HowItWorksPage,
            }),
          },
          {
            // Page « bientôt disponible » (hors MVP), retirée de la navbar et du pied de page le 02/12/2026.
            path: 'offres',
            lazy: async () => ({
              Component: (await import('@/features/static/pages/ComingSoonPages')).DealsPage,
            }),
          },
          {
            // Page « bientôt disponible », retirée du pied de page le 02/12/2026.
            path: 'contact',
            lazy: async () => ({
              Component: (await import('@/features/static/pages/ComingSoonPages')).ContactPage,
            }),
          },
          {
            path: 'faq',
            lazy: async () => ({
              Component: (await import('@/features/static/pages/FaqPage')).FaqPage,
            }),
          },
          {
            path: 'cgu',
            lazy: async () => ({
              Component: (await import('@/features/static/pages/TermsPage')).TermsPage,
            }),
          },
          {
            path: 'mentions-legales',
            lazy: async () => ({
              Component: (await import('@/features/static/pages/LegalNoticePage')).LegalNoticePage,
            }),
          },
          {
            path: 'confidentialite',
            lazy: async () => ({
              Component: (await import('@/features/static/pages/PrivacyPage')).PrivacyPage,
            }),
          },
          {
            path: '*',
            lazy: async () => ({
              Component: (await import('./NotFoundPage')).NotFoundPage,
            }),
          },
        ],
      },
      {
        // Planificateur d'événements (page « Événements » de la navbar) : comptes client (V2-1a).
        // Gabarit à part : la navbar du site, sans la section « Espace client ».
        // Déconnecté : la liste (/evenements) montre « Connecte-toi » sur place (SignInRequired, comme l'app) ;
        // les autres pages renvoient vers la connexion (RequireAuth).
        path: 'evenements',
        element: <EventsLayout />,
        children: [
          {
            element: <SignInRequired title="Événements" reason={SIGN_IN_REASONS.events} />,
            children: [
              {
                element: <RequireAuth area="client" />,
                children: [
                  {
                    index: true,
                    lazy: async () => ({
                      Component: (await import('@/features/events/pages/EventsPage')).EventsPage,
                    }),
                  },
                ],
              },
            ],
          },
          {
            element: <RequireAuth area="client" />,
            children: [
              ...['nouveau', ':eventId/modifier'].map((path) => ({
                path,
                lazy: async () => ({
                  Component: (await import('@/features/events/pages/EventFormPage')).EventFormPage,
                }),
              })),
              {
                path: ':eventId',
                lazy: async () => ({
                  Component: (await import('@/features/events/pages/EventDetailsPage'))
                    .EventDetailsPage,
                }),
              },
              {
                // Ancienne page « Ajouter un prestataire » : redirige vers la recherche « pour cet événement ».
                path: ':eventId/ajouter',
                lazy: async () => ({
                  Component: (await import('@/features/events/pages/AddProviderRedirect'))
                    .AddProviderRedirect,
                }),
              },
              ...[':eventId/besoins/nouveau', ':eventId/besoins/:needId/modifier'].map((path) => ({
                path,
                lazy: async () => ({
                  Component: (await import('@/features/events/pages/EventNeedFormPage'))
                    .EventNeedFormPage,
                }),
              })),
              {
                path: ':eventId/besoins/:needId',
                lazy: async () => ({
                  Component: (await import('@/features/events/pages/EventNeedPage')).EventNeedPage,
                }),
              },
              {
                path: ':eventId/comparer/:categorySlug',
                lazy: async () => ({
                  Component: (await import('@/features/events/pages/CompareQuotesPage'))
                    .CompareQuotesPage,
                }),
              },
              {
                path: ':eventId/devis',
                lazy: async () => ({
                  Component: (await import('@/features/events/pages/RequestQuotesPage'))
                    .RequestQuotesPage,
                }),
              },
            ],
          },
        ],
      },
      {
        // Espace client (C2 à C8) : comptes client (V2-1a).
        // Déconnecté : « Messages » (/espace/messages et ses conversations, une seule et même page) montre
        // « Connecte-toi » sur place (SignInRequired) ; les autres pages renvoient vers la connexion (RequireAuth).
        path: 'espace',
        element: <ClientLayout />,
        children: [
          {
            element: <SignInRequired title="Messages" reason={SIGN_IN_REASONS.messages} />,
            children: [
              {
                element: <RequireAuth area="client" />,
                children: spacePages('client').filter((route) =>
                  route.path?.startsWith('messages'),
                ),
              },
            ],
          },
          {
            element: <RequireAuth area="client" />,
            children: [
              ...spacePages('client').filter((route) => !route.path?.startsWith('messages')),
              {
                path: 'reservations',
                lazy: async () => ({
                  Component: (await import('@/features/bookings/pages/BookingsPage')).BookingsPage,
                }),
              },
              {
                path: 'avis',
                lazy: async () => ({
                  Component: (await import('@/features/reviews/pages/MyReviewsPage')).MyReviewsPage,
                }),
              },
              {
                path: 'avis/:bookingId',
                lazy: async () => ({
                  Component: (await import('@/features/reviews/pages/LeaveReviewPage'))
                    .LeaveReviewPage,
                }),
              },
              {
                path: 'compte',
                lazy: async () => ({
                  Component: (await import('@/features/account/pages/AccountPage')).AccountPage,
                }),
              },
            ],
          },
        ],
      },
      {
        // Espace prestataire (S1 à S8) : comptes prestataire (V2-1a).
        path: 'pro',
        element: <RequireAuth area="provider" />,
        children: [
          {
            element: <ProLayout />,
            children: [
              {
                index: true,
                lazy: async () => ({
                  Component: (await import('@/features/dashboard/pages/DashboardPage'))
                    .DashboardPage,
                }),
              },
              ...spacePages('provider'),
              {
                path: 'demandes/:id/devis',
                lazy: async () => ({
                  Component: (await import('@/features/quotes/pages/CreateQuotePage'))
                    .CreateQuotePage,
                }),
              },
              {
                // Sprint 5 : sa fiche vue comme un client, sans quitter l'espace pro.
                path: 'ma-page',
                lazy: async () => ({
                  Component: (await import('@/features/provider-profile/pages/MyPublicPage'))
                    .MyPublicPage,
                }),
              },
              {
                // « Publier un besoin », côté prestataire : les besoins des clients qui le concernent.
                path: 'opportunites',
                lazy: async () => ({
                  Component: (await import('@/features/opportunities/pages/OpportunitiesPage'))
                    .OpportunitiesPage,
                }),
              },
              {
                path: 'opportunites/:needId',
                lazy: async () => ({
                  Component: (await import('@/features/opportunities/pages/OpportunityPage'))
                    .OpportunityPage,
                }),
              },
              {
                // Sprint 4 de la refonte de l'espace pro (15/12/2026) : les devis acceptés.
                path: 'reservations',
                lazy: async () => ({
                  Component: (await import('@/features/bookings/pages/ProBookingsPage'))
                    .ProBookingsPage,
                }),
              },
              {
                path: 'agenda',
                lazy: async () => ({
                  Component: (await import('@/features/agenda/pages/AgendaPage')).AgendaPage,
                }),
              },
              {
                path: 'avis',
                lazy: async () => ({
                  Component: (await import('@/features/reviews/pages/ReceivedReviewsPage'))
                    .ReceivedReviewsPage,
                }),
              },
              {
                path: 'profil',
                lazy: async () => ({
                  Component: (await import('@/features/provider-onboarding/pages/MyProfilePage'))
                    .MyProfilePage,
                }),
              },
              {
                path: 'onboarding',
                lazy: async () => ({
                  Component: (await import('@/features/provider-onboarding/pages/OnboardingPage'))
                    .OnboardingPage,
                }),
              },
              {
                // « Mon compte » du prestataire : la même page que celle du client (V2-1a).
                path: 'compte',
                lazy: async () => ({
                  Component: (await import('@/features/account/pages/AccountPage')).AccountPage,
                }),
              },
            ],
          },
        ],
      },
      {
        // Administration (A1 à A4) : comptes admin.
        path: 'admin',
        element: <RequireAuth area="admin" />,
        children: [
          {
            element: <AdminLayout />,
            children: [
              {
                index: true,
                lazy: async () => ({
                  Component: (await import('@/features/admin/pages/AdminOverviewPage'))
                    .AdminOverviewPage,
                }),
              },
              {
                path: 'prestataires',
                lazy: async () => ({
                  Component: (await import('@/features/admin/pages/ProvidersPage')).ProvidersPage,
                }),
              },
              {
                path: 'prestataires/:id',
                lazy: async () => ({
                  Component: (await import('@/features/admin/pages/ProviderReviewPage'))
                    .ProviderReviewPage,
                }),
              },
              {
                path: 'signalements',
                lazy: async () => ({
                  Component: (await import('@/features/admin/pages/ReportsPage')).ReportsPage,
                }),
              },
              {
                path: 'utilisateurs',
                lazy: async () => ({
                  Component: (await import('@/features/admin/pages/UsersPage')).UsersPage,
                }),
              },
              {
                path: 'utilisateurs/:id',
                lazy: async () => ({
                  Component: (await import('@/features/admin/pages/UserDetailsPage'))
                    .UserDetailsPage,
                }),
              },
            ],
          },
        ],
      },
    ],
  },
];
