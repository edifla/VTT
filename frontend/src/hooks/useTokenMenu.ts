import { useState } from 'react';
import { findTokenBox, focusToken } from '../services/tokenButton';
import type { TokenMenuControl } from '../types/TokenMenuControl';
import type { TokenMenuPlace } from '../types/TokenMenuPlace';
import type { VisibleToken } from '../types/VisibleToken';

export function useTokenMenu(tokens: readonly VisibleToken[], isGm: boolean): TokenMenuControl {
  const [place, setPlace] = useState<TokenMenuPlace | null>(null);
  const token = tokens.find(({ id }) => id === place?.tokenId);
  if (place && !token) setPlace(null);
  function open(tokenId: string): void {
    const box = findTokenBox(tokenId);
    if (isGm && box) setPlace({ tokenId, x: box.right, y: box.top });
  }
  function dismiss(): void {
    setPlace(null);
  }
  function close(): void {
    setPlace(null);
    if (place) focusToken(place.tokenId);
  }
  return { opened: place && token ? { token, place } : null, open, close, dismiss };
}
