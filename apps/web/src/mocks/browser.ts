import { geoHandlers, handlers, mockDb } from '@afro/common/mocks';
import { setupWorker } from 'msw/browser';

// Les données mockées survivent au rechargement de la page (localStorage).
// Pour repartir de zéro : menu du compte → « Réinitialiser les données de démo ».
mockDb.enablePersistence(window.localStorage);

// L'autocomplétion des villes interroge la vraie API Géo (gratuite, sans clé), même en démo :
// on voit ainsi toutes les communes de France. Seul Playwright (mode « e2e ») la remplace par
// la fausse, pour des tests qui ne dépendent pas d'Internet.
const geo = import.meta.env.MODE === 'e2e' ? geoHandlers : [];

// Le « faux serveur » côté navigateur : un Service Worker intercepte les appels /api.
export const worker = setupWorker(...handlers, ...geo);
