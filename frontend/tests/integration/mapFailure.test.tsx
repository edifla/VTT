import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { openMap } from '../../src/canvas/openMap';
import { TableView } from '../../src/view/TableView';
import { FakeSocket } from '../support/FakeSocket';
import { clickOn } from '../support/playerTable';
import { GM_TOKENS, SCENE, TORCH } from '../support/scene';
import { stubServer } from '../support/server';

vi.mock('../../src/canvas/openMap');

describe('table without a map', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.resetAllMocks();
  });

  it('explains that the browser cannot draw the map, and keeps the lights working', async () => {
    vi.mocked(openMap).mockRejectedValue(new Error('WebGL is not available'));
    stubServer({ 'GET /api/players': () => Response.json([]) });
    render(<TableView participant={{ id: 'gm', name: 'Mestre', role: 'gm' }} onLeave={vi.fn()} onSessionOver={vi.fn()} />);
    FakeSocket.last.open();
    FakeSocket.last.receive({ type: 'scene.loaded', scene: SCENE });
    FakeSocket.last.receive({ type: 'view.updated', revision: 0, tokens: GM_TOKENS, lights: [TORCH] });

    await clickOn('Luzes');

    expect(await screen.findByText(/não conseguiu desenhar o mapa/)).toBeDefined();
    expect(screen.getByRole('switch', { name: 'Tocha' })).toBeDefined();
  });
});
