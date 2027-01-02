import type { Point } from '@vtt/geometry';
import type { MapActions } from '../types/MapActions';
import type { MapDrawing } from '../types/MapDrawing';
import type { MapGesture } from '../types/MapGesture';
import type { MapInput } from '../types/MapInput';
import type { ScreenSize } from '../types/ScreenSize';
import { toSceneUnits } from './camera';
import { CameraControl } from './CameraControl';
import { areLightsEqual, getSightArea, getViewers } from './sceneLight';
import { canMoveToken, createDropMarker, findTokenAt } from './dropTarget';

export class MapController {
  readonly camera: CameraControl;
  private readonly drawing: MapDrawing;
  private readonly actions: MapActions;
  private input: MapInput | null = null;
  private gesture: MapGesture | null = null;

  constructor(drawing: MapDrawing, actions: MapActions) {
    this.drawing = drawing;
    this.actions = actions;
    this.camera = new CameraControl((camera) => { drawing.moveCamera(camera); });
  }

  update(input: MapInput): void {
    const previous = this.input;
    this.input = input;
    this.camera.setMargins(input.margins);
    if (input.scene !== previous?.scene) this.drawing.showScene(input.scene);
    if (input.scene.id !== previous?.scene.id) this.camera.openScene(input.scene);
    this.drawing.showTokens(input.tokens, input.selectedId);
    this.updateLight(input, previous);
  }

  resize(screen: ScreenSize): void {
    this.drawing.resize(screen);
    this.camera.resize(screen);
  }

  press(point: Point): void {
    if (!this.input) return;
    const { tokens, isGm } = this.input;
    const movableTokens = tokens.filter((token) => canMoveToken(token, isGm));
    const token = findTokenAt(toSceneUnits(this.camera.current, point), movableTokens);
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
      this.camera.moveBy({ x: point.x - last.x, y: point.y - last.y });
      this.gesture = { type: 'camera', last: point };
    } else if (this.gesture && this.input) {
      const marker = createDropMarker(toSceneUnits(this.camera.current, point), this.gesture.token, this.input);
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
    this.camera.zoomAt(point, factor);
  }

  private updateLight({ scene, tokens, lights, isGm }: MapInput, previous: MapInput | null): void {
    const isSameScene = scene === previous?.scene;
    if (!isSameScene || !areLightsEqual(lights, previous.lights)) this.drawing.showLights({ lights, walls: scene.walls }, isGm);
    if (!isSameScene || tokens !== previous.tokens) this.drawing.showSight(getViewers(tokens), getSightArea(scene));
  }
}
