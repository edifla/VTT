import type { Point } from '@vtt/geometry';
import type { Camera } from '../types/Camera';
import type { MapActions } from '../types/MapActions';
import type { MapDrawing } from '../types/MapDrawing';
import type { MapGesture } from '../types/MapGesture';
import type { MapInput } from '../types/MapInput';
import type { ScreenSize } from '../types/ScreenSize';
import { fitCamera, moveCameraBy, toSceneUnits, zoomCameraAt } from './camera';
import { areLightsEqual, getSightArea, getViewers } from './sceneLight';
import { canMoveToken, createDropMarker, findTokenAt } from './dropTarget';

export class MapController {
  private readonly drawing: MapDrawing;
  private readonly actions: MapActions;
  private input: MapInput | null = null;
  private screen: ScreenSize | null = null;
  private camera: Camera = { x: 0, y: 0, zoom: 1 };
  private gesture: MapGesture | null = null;

  constructor(drawing: MapDrawing, actions: MapActions) {
    this.drawing = drawing;
    this.actions = actions;
  }

  update(input: MapInput): void {
    const previous = this.input;
    this.input = input;
    if (input.scene !== previous?.scene) this.drawing.showScene(input.scene);
    if (input.scene.id !== previous?.scene.id) this.fit();
    this.drawing.showTokens(input.tokens, input.selectedId);
    this.updateLight(input, previous);
  }

  resize(screen: ScreenSize): void {
    this.screen = screen;
    this.drawing.resize(screen);
    this.fit();
  }

  press(point: Point): void {
    if (!this.input) return;
    const { tokens, isGm } = this.input;
    const movableTokens = tokens.filter((token) => canMoveToken(token, isGm));
    const token = findTokenAt(toSceneUnits(this.camera, point), movableTokens);
    if (!token) {
      this.gesture = { type: 'camera', last: point };
      return;
    }
    this.gesture = { type: 'token', token, marker: null };
    this.actions.onSelect(token.id);
  }

  drag(point: Point): void {
    if (this.gesture?.type === 'camera') {
      const { last } = this.gesture;
      this.setCamera(moveCameraBy(this.camera, { x: point.x - last.x, y: point.y - last.y }));
      this.gesture = { type: 'camera', last: point };
    } else if (this.gesture && this.input) {
      const marker = createDropMarker(toSceneUnits(this.camera, point), this.gesture.token, this.input);
      this.gesture = { ...this.gesture, marker };
      this.drawing.showMarker(marker);
    }
  }

  release(): void {
    const { gesture } = this;
    this.cancel();
    if (gesture?.type !== 'token' || !gesture.marker) return;
    const { token, marker: { square } } = gesture;
    const hasMoved = square.column !== token.position.column || square.row !== token.position.row;
    if (hasMoved) this.actions.onMove(token.id, square);
  }

  cancel(): void {
    this.gesture = null;
    this.drawing.showMarker(null);
  }

  zoom(point: Point, factor: number): void {
    this.setCamera(zoomCameraAt(this.camera, point, factor));
  }

  private updateLight({ scene, tokens, lights, isGm }: MapInput, previous: MapInput | null): void {
    const isSameScene = scene === previous?.scene;
    if (!isSameScene || !areLightsEqual(lights, previous.lights)) this.drawing.showLights({ lights, walls: scene.walls }, isGm);
    if (!isSameScene || tokens !== previous.tokens) this.drawing.showSight(getViewers(tokens), getSightArea(scene));
  }

  private fit(): void {
    if (this.input && this.screen) this.setCamera(fitCamera(this.input.scene, this.screen));
  }

  private setCamera(camera: Camera): void {
    this.camera = camera;
    this.drawing.moveCamera(camera);
  }
}
