import { Assets, Container, Graphics, Sprite } from 'pixi.js';
import type { Texture } from 'pixi.js';
import { getSquareCenter } from '@vtt/geometry';
import type { Point } from '@vtt/geometry';
import type { VisibleToken } from '../types/VisibleToken';
import { SQUARE_SIZE } from './scale';

const RADIUS = 35;
const RING_WIDTH = 5;
const SELECTED_RING_WIDTH = 9;
export const MOVE_MS = 180;
const OUTLINE = 0x16242a;
const TORCH = 0xf5bd4f;
const CHALK = 0xeef4f1;

function getCenter({ position }: VisibleToken): Point {
  const { x, y } = getSquareCenter(position);
  return { x: x * SQUARE_SIZE, y: y * SQUARE_SIZE };
}

export class TokenShape {
  readonly view = new Container();
  private readonly ring = new Graphics();
  private readonly image = new Sprite();
  private from: Point;
  private to: Point;
  private start: number | null = null;

  constructor(token: VisibleToken, onLoaded: () => void) {
    this.from = getCenter(token);
    this.to = this.from;
    const mask = new Graphics().circle(0, 0, RADIUS).fill(CHALK);
    const base = new Graphics().circle(0, 0, RADIUS).fill(OUTLINE);
    this.image.anchor.set(1 / (1 + 1));
    this.image.mask = mask;
    this.view.addChild(base, mask, this.image, this.ring);
    this.view.position.copyFrom(this.from);
    void this.load(token.imageUrl).then(onLoaded);
  }

  show(token: VisibleToken, isSelected: boolean): void {
    const target = getCenter(token);
    if (target.x !== this.to.x || target.y !== this.to.y) {
      this.from = { x: this.view.x, y: this.view.y };
      this.to = target;
      this.start = performance.now();
    }
    const stroke = isSelected ? { color: TORCH, width: SELECTED_RING_WIDTH } : { color: CHALK, width: RING_WIDTH };
    this.ring.clear().circle(0, 0, RADIUS).stroke(stroke);
  }

  advance(now: number): boolean {
    if (this.start === null) return false;
    const progress = Math.min(Math.max((now - this.start) / MOVE_MS, 0), 1);
    this.view.position.set(
      this.from.x + (this.to.x - this.from.x) * progress,
      this.from.y + (this.to.y - this.from.y) * progress,
    );
    if (progress === 1) this.start = null;
    return this.start !== null;
  }

  destroy(): void {
    this.view.destroy({ children: true });
  }

  private async load(imageUrl: string): Promise<void> {
    const texture = await Assets.load<Texture>(imageUrl).catch(() => null);
    if (!texture || this.view.destroyed) return;
    this.image.texture = texture;
    this.image.setSize(RADIUS + RADIUS);
  }
}
