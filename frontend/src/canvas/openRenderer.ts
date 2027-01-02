import { Application } from 'pixi.js';

export async function openRenderer(host: HTMLElement): Promise<Application> {
  const app = new Application();
  const resolution = window.devicePixelRatio;
  await app.init({ preference: 'webgl', autoStart: false, antialias: true, autoDensity: true, resolution });
  host.appendChild(app.canvas);
  return app;
}
