import type { ApiClient } from '@afro/common';
import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { AppProviders } from './AppProviders';
import { routes } from './routes';

const router = createBrowserRouter(routes);

interface AppProps {
  /** Le client API choisi au démarrage (mocks ou Supabase), voir `apiClient.ts`. */
  apiClient?: ApiClient;
}

export function App({ apiClient }: AppProps) {
  return (
    <AppProviders apiClient={apiClient}>
      <RouterProvider router={router} />
    </AppProviders>
  );
}
