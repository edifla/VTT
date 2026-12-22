import { fileURLToPath } from 'node:url';
import { buildApp } from './app.js';
import { loadEnvironment } from './config/environment.js';
import { logger } from './config/logger.js';
import { registerShutdown } from './config/shutdown.js';

const ALL_INTERFACES = '0.0.0.0';
const INTERFACE_PATH = fileURLToPath(new URL('../../frontend/dist', import.meta.url));

const { port } = loadEnvironment();
export const app = await buildApp({ interfacePath: INTERFACE_PATH });
registerShutdown(app);
await app.listen({ port, host: ALL_INTERFACES });
logger.info(`VTT is running at http://localhost:${port}`);
