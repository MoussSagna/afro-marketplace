import { startErrorMonitoring } from './errorMonitoring';
import { initSentry } from './sentry';

// Allumé une fois, au démarrage de l'app (importé par app/_layout.tsx). Expo remplace ces variables à la
// construction de l'app : il faut les écrire telles quelles.
startErrorMonitoring(
  {
    dsn: process.env.EXPO_PUBLIC_SENTRY_DSN,
    usesDemoData: process.env.EXPO_PUBLIC_USE_MOCKS !== 'false',
  },
  initSentry,
);
