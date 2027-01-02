import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { openMap } from '../../src/canvas/openMap';
import type { OpenedMap } from '../../src/types/OpenedMap';
import { TableView } from '../../src/view/TableView';
import { FakeSocket } from './FakeSocket';
import { ANA_PRESENCE, BIA_PRESENCE, GM_PRESENCE } from './participants';
import { GM_TOKENS, SCENE, TORCH } from './scene';
import { stubServer } from './server';

export async function openGmTable(map: OpenedMap, leave: () => Promise<void> = () => Promise.resolve()): Promise<void> {
  stubServer({ 'GET /api/players': () => Response.json([]) });
  vi.mocked(openMap).mockResolvedValue(map);
  render(<TableView participant={{ id: 'gm', name: 'Mestre', role: 'gm' }} onLeave={leave} onSessionOver={vi.fn()} />);
  FakeSocket.last.open();
  FakeSocket.last.receive({ type: 'presence.updated', participants: [GM_PRESENCE, ANA_PRESENCE, BIA_PRESENCE] });
  FakeSocket.last.receive({ type: 'scene.loaded', scene: SCENE });
  FakeSocket.last.receive({ type: 'view.updated', revision: 0, tokens: GM_TOKENS, lights: [TORCH] });
  await screen.findByRole('button', { name: /^Goblin/ });
}
