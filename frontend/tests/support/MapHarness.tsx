import { MapCanvas } from '../../src/components/MapCanvas';
import { useMap } from '../../src/hooks/useMap';
import type { MapInput } from '../../src/types/MapInput';
import { SCENE } from './scene';

const INPUT: MapInput = { scene: SCENE, tokens: [], lights: [], isGm: false, isLost: false, selectedId: null, margins: { left: 0, right: 0 } };
const ACTIONS = { onSelect: () => undefined, onOpenMenu: () => undefined, onMove: () => undefined };

export function MapHarness({ hasScene = true }: { hasScene?: boolean }) {
  const { hostRef, isOpening, hasFailed } = useMap(hasScene ? INPUT : null, ACTIONS);
  return (
    <>
      <MapCanvas hostRef={hostRef} sceneName={hasScene ? SCENE.name : null} isOpening={isOpening} />
      {hasFailed && <p>failed</p>}
    </>
  );
}
