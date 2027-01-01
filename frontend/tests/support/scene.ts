import type { GmToken, SceneInfo } from '@vtt/shared';

export const SCENE: SceneInfo = {
  id: 'example',
  name: 'Sala da tocha',
  columns: 20,
  rows: 15,
  metersPerSquare: 1.5,
  backgroundUrl: '/world-assets/map.svg',
  walls: [{ id: 'wall', from: { x: 10, y: 3 }, to: { x: 10, y: 12 } }],
};

export const TORCH = {
  id: 'torch', name: 'Tocha', position: { x: 10.5, y: 1.5 }, brightRadius: 4, dimRadius: 8, isLit: true,
};

export const WARRIOR = {
  id: 'warrior', name: 'Guerreira', imageUrl: '/world-assets/warrior.svg', position: { column: 7, row: 4 }, isMine: true,
};

export const GOBLIN = {
  id: 'goblin', name: 'Goblin', imageUrl: '/world-assets/goblin.svg', position: { column: 12, row: 4 }, isMine: false,
};

export const GM_TOKENS: GmToken[] = [
  { ...WARRIOR, isMine: false, ownerId: 'ana' }, { ...GOBLIN, ownerId: null },
];
