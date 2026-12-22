import type {
  ClientMessage,
  GmServerMessage,
  GmToken,
  Light,
  PlayerServerMessage,
  PlayerToken,
  SceneInfo,
  ServerMessage,
  Wall,
} from '../../src/index.js';

export const WALL: Wall = { id: 'wall-1', from: { x: 5, y: 2 }, to: { x: 5, y: 6 } };

export const TORCH: Light = {
  id: 'light-1',
  name: 'Tocha',
  position: { x: 4.5, y: 2.5 },
  brightRadius: 4,
  dimRadius: 8,
  isLit: true,
};

export const PLAYER_TOKEN: PlayerToken = {
  id: 'token-1',
  name: 'Valeros',
  imageUrl: '/images/valeros.webp',
  position: { column: 4, row: 2 },
  isMine: true,
};

export const GM_TOKEN: GmToken = { ...PLAYER_TOKEN, isMine: false, ownerId: 'player-1' };

export const SCENE: SceneInfo = {
  id: 'scene-1',
  name: 'Sala da tocha',
  columns: 20,
  rows: 15,
  backgroundUrl: '/images/map.webp',
  walls: [WALL],
};

export const CLIENT_MESSAGES: ClientMessage[] = [
  { type: 'token.move', commandId: 'c1', tokenId: 'token-1', position: { column: 5, row: 2 } },
  { type: 'token.assign', commandId: 'c2', tokenId: 'token-1', ownerId: 'player-1' },
  { type: 'token.assign', commandId: 'c3', tokenId: 'token-1', ownerId: null },
  { type: 'light.toggle', commandId: 'c4', lightId: 'light-1', isLit: false },
];

export const COMMON_MESSAGES: Extract<PlayerServerMessage, GmServerMessage>[] = [
  { type: 'scene.loaded', scene: SCENE },
  { type: 'command.accepted', commandId: 'c1' },
  { type: 'command.rejected', commandId: 'c1', reason: 'BLOCKED' },
];

export const PLAYER_MESSAGES: PlayerServerMessage[] = [
  { type: 'view.updated', revision: 0, tokens: [PLAYER_TOKEN], lights: [TORCH] },
];

export const GM_MESSAGES: GmServerMessage[] = [
  { type: 'view.updated', revision: 1, tokens: [GM_TOKEN], lights: [TORCH] },
  { type: 'presence.updated', participants: [{ id: 'player-1', name: 'Ana', isConnected: true }] },
];

export const SERVER_MESSAGES: ServerMessage[] = [
  ...COMMON_MESSAGES,
  ...PLAYER_MESSAGES,
  ...GM_MESSAGES,
  { type: 'view.updated', revision: 2, tokens: [], lights: [] },
];
