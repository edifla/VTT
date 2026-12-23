import type { FastifyInstance } from 'fastify';
import type { SetupService } from '../services/setupService.js';

export type PreparedServer = {
  server: FastifyInstance;
  setup: SetupService;
};
