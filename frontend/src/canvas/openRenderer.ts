import { Application } from 'pixi.js';

const BACKGROUND = 0x16242a;

export async function openRenderer(host: HTMLElement): Promise<Application> {
  const app = new Application();
  const resolution = window.devicePixelRatio;
  await app.init({ preference: 'webgl', autoStart: false, antialias: true, autoDensity: true, background: BACKGROUND, resolution });
  host.appendChild(app.canvas);
  return app;
}
