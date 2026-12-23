import { playerSchema } from '@vtt/shared';
import type { CreatePlayerRequest, Player, UpdatePlayerRequest } from '@vtt/shared';
import { requestServer } from './serverRequest';

const PLAYERS_PATH = '/api/players';

function getPath(id: string): string {
  return `${PLAYERS_PATH}/${encodeURIComponent(id)}`;
}

export async function fetchPlayers(): Promise<Player[]> {
  return playerSchema.array().parse(await requestServer({ method: 'GET', path: PLAYERS_PATH }));
}

export async function createPlayer(body: CreatePlayerRequest): Promise<Player> {
  return playerSchema.parse(await requestServer({ method: 'POST', path: PLAYERS_PATH, body }));
}

export async function updatePlayer(id: string, body: UpdatePlayerRequest): Promise<Player> {
  return playerSchema.parse(await requestServer({ method: 'PATCH', path: getPath(id), body }));
}

export async function deletePlayer(id: string): Promise<void> {
  await requestServer({ method: 'DELETE', path: getPath(id) });
}
