import { Application, Container, Graphics } from 'pixi.js';
import type { Point, SightArea, Surroundings } from '@vtt/geometry';
import type { SceneInfo } from '@vtt/shared';
import type { Camera } from '../types/Camera';
import type { DropMarker } from '../types/DropMarker';
import type { MapDrawing } from '../types/MapDrawing';
import type { ScreenSize } from '../types/ScreenSize';
import type { VisibleToken } from '../types/VisibleToken';
import { DarknessLayer } from './DarknessLayer';
import { GroundLayer } from './GroundLayer';
import { drawMarker } from './mapShapes';
import { getCameraTransform } from './scale';
import { TokenLayer } from './TokenLayer';

const BACKGROUND = 0x16242a;

export class MapStage implements MapDrawing {
  private readonly app: Application;
  private readonly ground = new GroundLayer(() => { this.requestDraw(); });
  private readonly darkness: DarknessLayer;
  private readonly tokens = new TokenLayer(() => { this.requestDraw(); });
  private readonly marker = new Graphics();
  private readonly pieces = new Container({ children: [this.tokens.view, this.marker] });
  private camera: Camera = { x: 0, y: 0, zoom: 1 };
  private frame: number | null = null;

  private constructor(app: Application) {
    this.app = app;
    this.darkness = new DarknessLayer(app.screen);
    app.stage.addChild(this.ground.view, this.darkness.view, this.pieces);
  }

  static async create(host: HTMLElement): Promise<MapStage> {
    const app = new Application();
    const resolution = window.devicePixelRatio;
    await app.init({ preference: 'webgl', autoStart: false, antialias: true, autoDensity: true, background: BACKGROUND, resolution });
    host.appendChild(app.canvas);
    return new MapStage(app);
  }

  resize({ width, height }: ScreenSize): void {
    this.app.renderer.resize(width, height);
    this.darkness.resize({ width, height });
    this.requestDraw();
  }

  showScene(scene: SceneInfo): void {
    this.ground.show(scene);
    this.requestDraw();
  }

  showLights(surroundings: Surroundings, isWholeSceneVisible: boolean): void {
    this.darkness.showWholeScene(isWholeSceneVisible);
    this.darkness.setLights(surroundings);
    this.requestDraw();
  }

  showSight(viewers: readonly Point[], area: SightArea): void {
    this.darkness.setViewers(viewers, area);
    this.requestDraw();
  }

  showTokens(tokens: readonly VisibleToken[], selectedId: string | null): void {
    this.tokens.show(tokens, selectedId);
    this.requestDraw();
  }

  showMarker(marker: DropMarker | null): void {
    this.marker.visible = marker !== null;
    if (marker) drawMarker(this.marker, marker);
    this.requestDraw();
  }

  moveCamera(camera: Camera): void {
    this.camera = camera;
    [this.ground.view, this.pieces].forEach((layer) => { layer.setFromMatrix(getCameraTransform(camera)); });
    this.requestDraw();
  }

  destroy(): void {
    if (this.frame !== null) cancelAnimationFrame(this.frame);
    this.darkness.destroy();
    this.app.destroy({ removeView: true }, { children: true });
  }

  private requestDraw(): void {
    this.frame ??= requestAnimationFrame((now) => { this.draw(now); });
  }

  private draw(now: number): void {
    this.frame = null;
    const isMoving = this.tokens.advance(now);
    this.darkness.update(this.app.renderer, this.camera);
    this.app.render();
    if (isMoving) this.requestDraw();
  }
}
