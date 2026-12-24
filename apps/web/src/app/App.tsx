import type { ApiClient } from '@afro/common';
import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { captureError } from '@/lib/errorMonitoring';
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
      {/* onError : une page qui plante est attrapée par le routeur ; on la transmet au suivi des erreurs. */}
      <RouterProvider router={router} onError={captureError} />
    </AppProviders>
  );
}
