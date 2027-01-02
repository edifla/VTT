import type { MapActions } from '../types/MapActions';
import type { OpenedMap } from '../types/OpenedMap';
import { MapController } from './MapController';
import { listenToMap } from './mapEvents';
import { MapStage } from './MapStage';

export async function openMap(host: HTMLElement, actions: MapActions): Promise<OpenedMap> {
  const stage = await MapStage.create(host);
  const controller = new MapController(stage, actions);
  const stopListening = listenToMap(host, controller);
  return {
    camera: controller.camera,
    update(input) { controller.update(input); },
    close() {
      stopListening();
      stage.destroy();
    },
  };
}
