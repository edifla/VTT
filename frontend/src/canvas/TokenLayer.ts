import { Container } from 'pixi.js';
import type { VisibleToken } from '../types/VisibleToken';
import { TokenShape } from './TokenShape';

export class TokenLayer {
  readonly view = new Container();
  private readonly shapes = new Map<string, TokenShape>();
  private readonly onChange: () => void;

  constructor(onChange: () => void) {
    this.onChange = onChange;
  }

  show(tokens: readonly VisibleToken[], selectedId: string | null): void {
    const ids = new Set(tokens.map(({ id }) => id));
    this.shapes.forEach((shape, id) => {
      if (ids.has(id)) return;
      shape.destroy();
      this.shapes.delete(id);
    });
    tokens.forEach((token) => { this.getShape(token).show(token, token.id === selectedId); });
  }

  advance(now: number): boolean {
    return [...this.shapes.values()].map((shape) => shape.advance(now)).includes(true);
  }

  private getShape(token: VisibleToken): TokenShape {
    const existing = this.shapes.get(token.id);
    if (existing) return existing;
    const shape = new TokenShape(token, this.onChange);
    this.view.addChild(shape.view);
    this.shapes.set(token.id, shape);
    return shape;
  }
}
