import type { Light } from '@vtt/shared';
import type { StoredToken } from '../types/StoredToken.js';
import type { World } from '../types/World.js';

export function findToken({ scene }: World, id: string): StoredToken | undefined {
  return scene.get().tokens.find((token) => token.id === id);
}

export function replaceToken({ scene }: World, changed: StoredToken): void {
  const tokens = scene.get().tokens.map((token) => (token.id === changed.id ? changed : token));
  scene.set({ ...scene.get(), tokens });
}

export function findLight({ scene }: World, id: string): Light | undefined {
  return scene.get().lights.find((light) => light.id === id);
}

export function replaceLight({ scene }: World, changed: Light): void {
  const lights = scene.get().lights.map((light) => (light.id === changed.id ? changed : light));
  scene.set({ ...scene.get(), lights });
}
