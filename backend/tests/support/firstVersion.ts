export const WORLD_V1 = {
  schemaVersion: 1,
  participants: [
    { id: 'gm', name: 'Mestre', role: 'gm', passwordHash: 'gm-hash' },
    { id: 'ana', name: 'Ana', role: 'player', passwordHash: null },
    { id: 'bia', name: 'Bia', role: 'player', passwordHash: 'bia-hash' },
  ],
};

export const SCENE_V1 = {
  schemaVersion: 1,
  id: 'example',
  name: 'Minha campanha',
  columns: 20,
  rows: 15,
  backgroundUrl: '/world-assets/map.svg',
  walls: [{ id: 'wall', from: { x: 10, y: 3 }, to: { x: 10, y: 12 } }],
  lights: [{ id: 'torch', name: 'Tocha', position: { x: 10.5, y: 1.5 }, brightRadius: 4, dimRadius: 8, isLit: false }],
  tokens: [
    { id: 'warrior', name: 'Guerreira', imageUrl: '/world-assets/warrior.svg', position: { column: 3, row: 2 }, ownerId: 'ana' },
  ],
};

export const SESSIONS_V1 = {
  schemaVersion: 1,
  sessions: [{ tokenHash: 'hash', participantId: 'ana', expiresAt: '2027-01-21T20:00:00.000Z' }],
};
