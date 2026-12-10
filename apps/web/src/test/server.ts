import { geoHandlers, handlers } from '@afro/common/mocks';
import { setupServer } from 'msw/node';

// geoHandlers : la fausse API Géo (autocomplétion des villes), pour ne jamais appeler Internet en test.
export const server = setupServer(...handlers, ...geoHandlers);
