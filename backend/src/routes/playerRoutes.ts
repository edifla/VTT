import { createPlayerRequestSchema, idSchema, playerSchema, updatePlayerRequestSchema } from '@vtt/shared';
import type { FastifyInstance } from 'fastify';
import type { PlayerService } from '../services/playerService.js';
import type { PlayerParams } from '../types/PlayerParams.js';
import type { Services } from '../types/Services.js';
import { requireGm } from './gmOnly.js';
import { parseInput } from './requestInput.js';

const PLAYERS_PATH = '/api/players';
const PLAYER_PATH = `${PLAYERS_PATH}/:id`;
const CREATED = 201;
const NO_CONTENT = 204;

function registerCollection(group: FastifyInstance, players: PlayerService): void {
  group.get(PLAYERS_PATH, () => players.list().map((player) => playerSchema.parse(player)));
  group.post(PLAYERS_PATH, async (request, reply) => {
    const player = await players.create(parseInput(createPlayerRequestSchema, request.body));
    return reply.status(CREATED).send(playerSchema.parse(player));
  });
}

function registerPlayer(group: FastifyInstance, players: PlayerService): void {
  group.patch<PlayerParams>(PLAYER_PATH, async ({ params, body }) => {
    const id = parseInput(idSchema, params.id);
    return playerSchema.parse(await players.update(id, parseInput(updatePlayerRequestSchema, body)));
  });
  group.delete<PlayerParams>(PLAYER_PATH, ({ params }, reply) => {
    players.remove(parseInput(idSchema, params.id));
    return reply.status(NO_CONTENT).send();
  });
}

export async function registerPlayerRoutes(app: FastifyInstance, { players, sessions }: Services): Promise<void> {
  await app.register((group, _options, done) => {
    group.addHook('onRequest', (request, _reply, next) => {
      requireGm(request, sessions);
      next();
    });
    registerCollection(group, players);
    registerPlayer(group, players);
    done();
  });
}
