import { Container, Graphics } from 'pixi.js';
import type { GridSize, Point, SightArea, Surroundings } from '@vtt/geometry';
import type { Camera } from '../types/Camera';
import type { ScreenSize } from '../types/ScreenSize';
import type { TextureRenderer } from '../types/TextureRenderer';
import { createLightShape, createSightShape } from './lightShapes';
import { getCameraTransform, SQUARE_SIZE } from './scale';
import { ShadeTexture } from './ShadeTexture';

const GM_SHADE = 0.6;
const MASK_COLOR = 0xffffff;

function isSameCamera(a: Camera, b: Camera | null): boolean {
  return a.x === b?.x && a.y === b.y && a.zoom === b.zoom;
}

export class DarknessLayer {
  readonly view: Container;
  private readonly light: ShadeTexture;
  private readonly sight: ShadeTexture;
  private readonly mapArea = new Graphics({ visible: false });
  private lastCamera: Camera | null = null;
  private isLightOutdated = true;
  private isSightOutdated = true;

  constructor(screen: ScreenSize) {
    this.light = new ShadeTexture(screen);
    this.sight = new ShadeTexture(screen);
    this.view = new Container({ children: [this.light.sprite, this.sight.sprite, this.mapArea] });
  }

  setMapSize({ columns, rows }: GridSize): void {
    this.mapArea.clear().rect(0, 0, columns * SQUARE_SIZE, rows * SQUARE_SIZE).fill(MASK_COLOR);
  }

  showWholeScene(isWholeSceneVisible: boolean): void {
    this.light.sprite.alpha = isWholeSceneVisible ? GM_SHADE : 1;
    this.light.sprite.mask = isWholeSceneVisible ? this.mapArea : null;
    this.sight.sprite.visible = !isWholeSceneVisible;
    this.mapArea.visible = isWholeSceneVisible;
    [this.light, this.sight].forEach((shade) => { shade.smoothEdges(isWholeSceneVisible); });
  }

  setLights({ lights, walls }: Surroundings): void {
    this.light.replaceShapes(lights.filter(({ isLit }) => isLit).map((light) => createLightShape(light, walls)));
    this.isLightOutdated = true;
  }

  setViewers(viewers: readonly Point[], area: SightArea): void {
    this.sight.replaceShapes(viewers.map((viewer) => createSightShape(viewer, area)));
    this.isSightOutdated = true;
  }

  resize(screen: ScreenSize): void {
    this.light.resize(screen);
    this.sight.resize(screen);
    this.refresh();
  }

  refresh(): void {
    this.isLightOutdated = true;
    this.isSightOutdated = true;
  }

  update(renderer: TextureRenderer, camera: Camera): void {
    const hasCameraMoved = !isSameCamera(camera, this.lastCamera);
    if (this.isLightOutdated || hasCameraMoved) this.light.draw(renderer, camera);
    if (this.isSightOutdated || hasCameraMoved) this.sight.draw(renderer, camera);
    this.mapArea.setFromMatrix(getCameraTransform(camera));
    this.isLightOutdated = false;
    this.isSightOutdated = false;
    this.lastCamera = { ...camera };
  }

  destroy(): void {
    this.view.removeChildren();
    this.light.destroy();
    this.sight.destroy();
    this.mapArea.destroy();
    this.view.destroy();
  }
}
