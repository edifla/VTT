import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { expect, vi } from 'vitest';
import { openMap } from '../../src/canvas/openMap';
import type { OpenedMap } from '../../src/types/OpenedMap';
import { TableView } from '../../src/view/TableView';
import { FakeSocket } from './FakeSocket';
import { SCENE, TORCH, WARRIOR } from './scene';

export async function openPlayerTable(map: OpenedMap, leave: () => Promise<void> = () => Promise.resolve()): Promise<void> {
  FakeSocket.install();
  vi.mocked(openMap).mockResolvedValue(map);
  render(<TableView participant={{ id: 'ana', name: 'Ana', role: 'player' }} onLeave={leave} onSessionOver={vi.fn()} />);
  FakeSocket.last.open();
  FakeSocket.last.receive({ type: 'scene.loaded', scene: SCENE });
  FakeSocket.last.receive({ type: 'view.updated', revision: 0, tokens: [WARRIOR], lights: [TORCH] });
  await vi.waitFor(() => { expect(screen.getByRole('application').tabIndex).toBe(0); });
}

export function clickOn(name: string): Promise<void> {
  return userEvent.click(screen.getByRole('button', { name }));
}
