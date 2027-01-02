import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { openMap } from '../../src/canvas/openMap';
import type { OpenedMap } from '../../src/types/OpenedMap';
import { MapHarness } from '../support/MapHarness';
import { createOpenedMap } from '../support/openedMap';

vi.mock('../../src/canvas/openMap');

function renderMap(hasScene = true): PromiseWithResolvers<OpenedMap> {
  const opening = Promise.withResolvers<OpenedMap>();
  vi.mocked(openMap).mockReturnValue(opening.promise);
  render(<MapHarness hasScene={hasScene} />);
  return opening;
}

function isBusy(): string | null {
  return screen.getByRole('img', { name: /^Mapa/ }).getAttribute('aria-busy');
}

describe('MapCanvas', () => {
  afterEach(() => {
    cleanup();
    vi.resetAllMocks();
  });

  it('is busy until the map opens', async () => {
    const opening = renderMap();
    const beforeOpening = isBusy();

    await act(async () => { opening.resolve(createOpenedMap()); await opening.promise; });

    expect(beforeOpening).toBe('true');
    expect(isBusy()).toBe('false');
  });

  it('stays busy and says so while the scene does not arrive', async () => {
    const opening = renderMap(false);

    await act(async () => { opening.resolve(createOpenedMap()); await opening.promise; });

    expect(isBusy()).toBe('true');
    expect(screen.getByText('Abrindo o mapa…')).toBeDefined();
  });

  it('stops being busy when the map does not open', async () => {
    const opening = renderMap();

    await act(async () => { opening.reject(new Error('No WebGL')); await opening.promise.catch(() => undefined); });

    expect(isBusy()).toBe('false');
    expect(screen.getByText('failed')).toBeDefined();
  });
});
