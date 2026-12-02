import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import { createAppApiClient } from './app/apiClient';
import './index.css';

/**
 * Active MSW (données mockées) si VITE_USE_MOCKS=true.
 * L'import est dynamique : en production sans mocks, MSW n'est même pas téléchargé.
 */
async function enableMocking() {
  if (import.meta.env.VITE_USE_MOCKS !== 'true') return;
  const { worker } = await import('./mocks/browser');
  await worker.start({ onUnhandledRequest: 'bypass' });
}

// Les mocks et le client API sont prêts avant le premier affichage.
Promise.all([enableMocking(), createAppApiClient(import.meta.env)]).then(([, apiClient]) => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App apiClient={apiClient} />
    </StrictMode>,
  );
});
