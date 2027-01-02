import { useMemo } from 'react';
import type { MapInput } from '../types/MapInput';
import type { MapInputSource } from '../types/MapInputSource';

const BUTTONS_WIDTH = 68;
const PANEL_WIDTH = 320;
const COLLAPSED_MARGINS = { left: BUTTONS_WIDTH, right: BUTTONS_WIDTH };
const OPEN_MARGINS = { left: BUTTONS_WIDTH, right: BUTTONS_WIDTH + PANEL_WIDTH };

export function useMapInput({ scene, view, isLost, isGm, selectedId, isPanelOpen }: MapInputSource): MapInput | null {
  return useMemo(() => {
    if (!scene || !view) return null;
    const margins = isPanelOpen ? OPEN_MARGINS : COLLAPSED_MARGINS;
    return { scene, tokens: view.tokens, lights: view.lights, isGm, isLost, selectedId, margins };
  }, [scene, view, isLost, isGm, selectedId, isPanelOpen]);
}
