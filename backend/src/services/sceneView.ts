import { isSquareVisible } from '@vtt/geometry';
import type { PlayerToken, SceneInfo } from '@vtt/shared';
import type { Actor } from '../types/Actor.js';
import type { SceneView } from '../types/SceneView.js';
import type { StoredToken } from '../types/StoredToken.js';
import type { World } from '../types/World.js';

function describeToken({ id, name, imageUrl, position, ownerId }: StoredToken, participantId: string): PlayerToken {
  return { id, name, imageUrl, position, isMine: ownerId === participantId };
}

export function listVisibleTokens({ scene }: World, { participantId, isGm }: Actor): StoredToken[] {
  const { tokens, lights, walls } = scene.get();
  if (isGm) return tokens;
  const viewers = tokens.filter(({ ownerId }) => ownerId === participantId).map(({ position }) => position);
  return tokens.filter(
    ({ ownerId, position }) => ownerId === participantId || isSquareVisible(position, { viewers, lights, walls }),
  );
}

export function describeView(world: World, actor: Actor): SceneView {
  const { lights } = world.scene.get();
  const visible = listVisibleTokens(world, actor);
  if (!actor.isGm) return { lights, tokens: visible.map((token) => describeToken(token, actor.participantId)) };
  const tokens = visible.map((token) => ({
    ...describeToken(token, actor.participantId),
    ownerId: token.ownerId,
  }));
  return { lights, tokens };
}

export function describeScene({ scene }: World): SceneInfo {
  const { id, name, columns, rows, metersPerSquare, backgroundUrl, walls } = scene.get();
  return { id, name, columns, rows, metersPerSquare, backgroundUrl, walls };
}
