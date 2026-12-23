import { Assets, Container, Sprite } from 'pixi.js';
import type { Texture } from 'pixi.js';
import type { SceneInfo } from '@vtt/shared';
import { createGrid } from './mapShapes';
import { SQUARE_SIZE } from './scale';

export class GroundLayer {
  readonly view = new Container();
  private readonly onChange: () => void;

  constructor(onChange: () => void) {
    this.onChange = onChange;
  }

  show(scene: SceneInfo): void {
    this.view.removeChildren().forEach((child) => { child.destroy(); });
    const background = new Sprite();
    this.view.addChild(background, createGrid(scene));
    void Assets.load<Texture>(scene.backgroundUrl).catch(() => null).then((texture) => {
      if (!texture || background.destroyed) return;
      background.texture = texture;
      background.setSize(scene.columns * SQUARE_SIZE, scene.rows * SQUARE_SIZE);
      this.onChange();
    });
  }
}
