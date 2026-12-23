import { Application, Assets, Container, Graphics, Sprite } from 'pixi.js';
import type { Texture } from 'pixi.js';
import type { SceneInfo } from '@vtt/shared';
import type { Camera } from '../types/Camera';
import type { DropMarker } from '../types/DropMarker';
import type { MapDrawing } from '../types/MapDrawing';
import type { ScreenSize } from '../types/ScreenSize';
import type { VisibleToken } from '../types/VisibleToken';
import { createGrid, drawMarker } from './mapShapes';
import { SQUARE_SIZE } from './scale';
import { TokenLayer } from './TokenLayer';

const BACKGROUND = 0x16242a;

export class MapStage implements MapDrawing {
  private readonly app: Application;
  private readonly ground = new Container();
  private readonly tokens = new TokenLayer(() => { this.requestDraw(); });
  private readonly marker = new Graphics();
  private readonly world = new Container({ children: [this.ground, this.tokens.view, this.marker] });
  private frame: number | null = null;

  private constructor(app: Application) {
    this.app = app;
    app.stage.addChild(this.world);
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
    this.requestDraw();
  }

  showScene(scene: SceneInfo): void {
    this.ground.removeChildren().forEach((child) => { child.destroy(); });
    const background = new Sprite();
    this.ground.addChild(background, createGrid(scene));
    void Assets.load<Texture>(scene.backgroundUrl).catch(() => null).then((texture) => {
      if (!texture || background.destroyed) return;
      background.texture = texture;
      background.setSize(scene.columns * SQUARE_SIZE, scene.rows * SQUARE_SIZE);
      this.requestDraw();
    });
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

  moveCamera({ x, y, zoom }: Camera): void {
    this.world.scale.set(zoom);
    this.world.position.set(-x * zoom, -y * zoom);
    this.requestDraw();
  }

  destroy(): void {
    if (this.frame !== null) cancelAnimationFrame(this.frame);
    this.app.destroy({ removeView: true }, { children: true });
  }

  private requestDraw(): void {
    this.frame ??= requestAnimationFrame((now) => { this.draw(now); });
  }

  private draw(now: number): void {
    this.frame = null;
    const isMoving = this.tokens.advance(now);
    this.app.render();
    if (isMoving) this.requestDraw();
  }
}
