import type { RejectionReason } from '@vtt/shared';
import { findParticipant } from '../data/participantData.js';
import { findToken, replaceToken } from '../data/sceneData.js';
import type { Command } from '../types/Command.js';

export function assignToken({ world, actor, message }: Command<'token.assign'>): RejectionReason | null {
  if (!actor.isGm) return 'FORBIDDEN';
  const token = findToken(world, message.tokenId);
  const { ownerId } = message;
  const isOwnerValid = ownerId === null || findParticipant(world, ownerId)?.role === 'player';
  if (!token || !isOwnerValid) return 'NOT_AVAILABLE';
  replaceToken(world, { ...token, ownerId });
  return null;
}
