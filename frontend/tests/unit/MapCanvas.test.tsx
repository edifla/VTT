import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { openMap } from '../../src/canvas/openMap';
import { MapCanvas } from '../../src/components/MapCanvas';
import type { OpenedMap } from '../../src/types/OpenedMap';
import { SCENE } from '../support/scene';

vi.mock('../../src/canvas/openMap');

const INPUT = { scene: SCENE, tokens: [], lights: [], isGm: false, selectedId: null };

function renderMap(): PromiseWithResolvers<OpenedMap> {
  const opening = Promise.withResolvers<OpenedMap>();
  vi.mocked(openMap).mockReturnValue(opening.promise);
  render(<MapCanvas input={INPUT} onSelect={vi.fn()} onMove={vi.fn()} />);
  return opening;
}

function isBusy(): string | null {
  return screen.getByRole('img', { name: 'Mapa: Sala da tocha' }).getAttribute('aria-busy');
}

describe('MapCanvas', () => {
  afterEach(() => {
    cleanup();
    vi.resetAllMocks();
  });

  it('is busy until the map opens', async () => {
    const opening = renderMap();
    const beforeOpening = isBusy();

    await act(async () => { opening.resolve({ update: vi.fn(), close: vi.fn() }); await opening.promise; });

    expect(beforeOpening).toBe('true');
    expect(isBusy()).toBe('false');
  });

  it('stops being busy and explains the problem when the map does not open', async () => {
    const opening = renderMap();

    await act(async () => { opening.reject(new Error('No WebGL')); await opening.promise.catch(() => undefined); });

    expect(isBusy()).toBe('false');
    expect(screen.getByRole('alert').textContent).toContain('não conseguiu desenhar o mapa');
  });
});
