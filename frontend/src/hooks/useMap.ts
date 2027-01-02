import { useEffect, useRef, useState } from 'react';
import { openMap } from '../canvas/openMap';
import type { MapActions } from '../types/MapActions';
import type { MapInput } from '../types/MapInput';
import type { MapView } from '../types/MapView';
import type { OpenedMap } from '../types/OpenedMap';

export function useMap(input: MapInput | null, actions: MapActions): MapView {
  const hostRef = useRef<HTMLDivElement>(null);
  const actionsRef = useRef(actions);
  const [map, setMap] = useState<OpenedMap | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  useEffect(() => { actionsRef.current = actions; });
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;
    let isCurrent = true;
    const opening = openMap(host, {
      onSelect(tokenId) { actionsRef.current.onSelect(tokenId); },
      onOpenMenu(tokenId) { actionsRef.current.onOpenMenu(tokenId); },
      onMove(tokenId, position) { actionsRef.current.onMove(tokenId, position); },
    });
    opening.then((opened) => { if (isCurrent) setMap(opened); }, () => { if (isCurrent) setHasFailed(true); });
    return () => {
      isCurrent = false;
      void opening.then((opened) => { opened.close(); }, () => undefined);
    };
  }, []);
  useEffect(() => { if (input) map?.update(input); }, [map, input]);
  return { hostRef, isOpening: !hasFailed && (!map || !input), hasFailed, camera: map?.camera ?? null };
}
