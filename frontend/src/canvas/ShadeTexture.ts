import { Container, RenderTexture, Sprite } from 'pixi.js';
import type { Camera } from '../types/Camera';
import type { ScreenSize } from '../types/ScreenSize';
import type { TextureRenderer } from '../types/TextureRenderer';
import { getCameraTransform } from './scale';

const RESOLUTION = 0.5;

export class ShadeTexture {
  readonly sprite: Sprite;
  private readonly shapes = new Container();
  private readonly texture: RenderTexture;

  constructor({ width, height }: ScreenSize) {
    this.texture = RenderTexture.create({ width: width * RESOLUTION, height: height * RESOLUTION, dynamic: true });
    this.sprite = new Sprite({ texture: this.texture, blendMode: 'multiply', width, height });
  }

  replaceShapes(shapes: readonly Container[]): void {
    this.shapes.removeChildren().forEach((shape) => shape.destroy({ children: true }));
    shapes.forEach((shape) => this.shapes.addChild(shape));
  }

  smoothEdges(isSmooth: boolean): void {
    const { style } = this.texture.source;
    style.scaleMode = isSmooth ? 'linear' : 'nearest';
    style.update();
  }

  resize({ width, height }: ScreenSize): void {
    this.texture.resize(width * RESOLUTION, height * RESOLUTION);
    this.sprite.setSize(width, height);
  }

  draw(renderer: TextureRenderer, camera: Camera): void {
    renderer.render({
      container: this.shapes,
      target: this.texture,
      clear: true,
      clearColor: 'black',
      transform: getCameraTransform(camera, RESOLUTION),
    });
  }

  destroy(): void {
    this.shapes.destroy({ children: true });
    this.sprite.destroy();
    this.texture.destroy(true);
  }
}
