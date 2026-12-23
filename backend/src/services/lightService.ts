import type { RejectionReason } from '@vtt/shared';
import { findLight, replaceLight } from '../data/sceneData.js';
import type { Command } from '../types/Command.js';

export function toggleLight({ world, actor, message }: Command<'light.toggle'>): RejectionReason | null {
  if (!actor.isGm) return 'FORBIDDEN';
  const light = findLight(world, message.lightId);
  if (!light) return 'NOT_AVAILABLE';
  replaceLight(world, { ...light, isLit: message.isLit });
  return null;
}
