import { isInsideGrid, isMovementBlocked } from '@vtt/geometry';
import type { RejectionReason } from '@vtt/shared';
import { replaceToken } from '../data/sceneData.js';
import type { Command } from '../types/Command.js';
import { listVisibleTokens } from './sceneView.js';

export function moveToken({ world, actor, message }: Command<'token.move'>): RejectionReason | null {
  const token = listVisibleTokens(world, actor).find(({ id }) => id === message.tokenId);
  if (!token) return 'NOT_AVAILABLE';
  if (!actor.isGm && token.ownerId !== actor.participantId) return 'FORBIDDEN';
  const scene = world.scene.get();
  if (!isInsideGrid(message.position, scene)) return 'OUT_OF_BOUNDS';
  if (!actor.isGm && isMovementBlocked(token.position, message.position, scene.walls)) return 'BLOCKED';
  replaceToken(world, { ...token, position: message.position });
  return null;
}
