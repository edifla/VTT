import { Container } from 'pixi.js';
import type { Point, SightArea, Surroundings } from '@vtt/geometry';
import type { Camera } from '../types/Camera';
import type { ScreenSize } from '../types/ScreenSize';
import type { TextureRenderer } from '../types/TextureRenderer';
import { createLightShape, createSightShape } from './lightShapes';
import { ShadeTexture } from './ShadeTexture';

const GM_SHADE = 0.6;

function isSameCamera(a: Camera, b: Camera | null): boolean {
  return a.x === b?.x && a.y === b.y && a.zoom === b.zoom;
}

export class DarknessLayer {
  readonly view: Container;
  private readonly light: ShadeTexture;
  private readonly sight: ShadeTexture;
  private lastCamera: Camera | null = null;
  private isLightOutdated = true;
  private isSightOutdated = true;

  constructor(screen: ScreenSize) {
    this.light = new ShadeTexture(screen);
    this.sight = new ShadeTexture(screen);
    this.view = new Container({ children: [this.light.sprite, this.sight.sprite] });
  }

  showWholeScene(isWholeSceneVisible: boolean): void {
    this.light.sprite.alpha = isWholeSceneVisible ? GM_SHADE : 1;
    this.sight.sprite.visible = !isWholeSceneVisible;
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
    this.isLightOutdated = false;
    this.isSightOutdated = false;
    this.lastCamera = { ...camera };
  }

  destroy(): void {
    this.view.removeChildren();
    this.light.destroy();
    this.sight.destroy();
    this.view.destroy();
  }
}
