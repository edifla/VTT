import type { RenderOptions } from 'pixi.js';

export type TextureRenderer = {
  render: (options: RenderOptions) => void;
};
