import type { CreatePlayerRequest, UpdatePlayerRequest } from '@vtt/shared';
import type { PlayerFormValues } from '../types/PlayerFormValues';

export function toCreateRequest({ name, password }: PlayerFormValues): CreatePlayerRequest {
  return password === '' ? { name } : { name, password };
}

export function toUpdateRequest({ name, password, removesPassword }: PlayerFormValues): UpdatePlayerRequest {
  return removesPassword ? { name, password: null } : toCreateRequest({ name, password, removesPassword });
}
