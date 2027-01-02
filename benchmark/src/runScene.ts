import { Application, Container, Graphics, Sprite, Texture } from 'pixi.js';
import type { Point } from '@vtt/geometry';
import { DarknessLayer, SQUARE_SIZE } from '@vtt/frontend/canvas';
import type { Camera } from '@vtt/frontend/canvas';
import { createTestScene } from './testScene.ts';

const TOKEN_COLOR = 0xd97706;
const CHECKER = ['#6b7a4f', '#7d8c5c'];
const TOKEN_MARGIN = 4;

function createMap(size: number): Sprite {
  const canvas = new OffscreenCanvas(size * SQUARE_SIZE, size * SQUARE_SIZE);
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas 2D is not available');
  Array.from({ length: size * size }, (_, index) => {
    const column = index % size;
    const row = Math.floor(index / size);
    context.fillStyle = CHECKER.at((column + row) % CHECKER.length) ?? '';
    context.fillRect(column * SQUARE_SIZE, row * SQUARE_SIZE, SQUARE_SIZE, SQUARE_SIZE);
  });
  return new Sprite(Texture.from(canvas.transferToImageBitmap()));
}

export async function runScene(): Promise<(token: Point, camera: Camera) => void> {
  const app = new Application();
  await app.init({ resizeTo: window, preference: 'webgl', autoStart: false });
  document.body.appendChild(app.canvas);
  const { size, surroundings, area } = createTestScene();
  const token = new Graphics().circle(0, 0, SQUARE_SIZE / (1 + 1) - TOKEN_MARGIN).fill(TOKEN_COLOR);
  const world = new Container({ children: [createMap(size), token] });
  const darkness = new DarknessLayer(app.screen);
  darkness.showWholeScene(false);
  darkness.setLights(surroundings);
  app.stage.addChild(world, darkness.view);
  return (position, camera) => {
    token.position.set(position.x * SQUARE_SIZE, position.y * SQUARE_SIZE);
    world.scale.set(camera.zoom);
    world.position.set(-camera.x * camera.zoom, -camera.y * camera.zoom);
    darkness.setViewers([position], area);
    darkness.update(app.renderer, camera);
    app.render();
  };
}
