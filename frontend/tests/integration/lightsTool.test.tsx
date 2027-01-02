import { act, cleanup, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FakeSocket } from '../support/FakeSocket';
import { openGmTable } from '../support/gmTable';
import { createOpenedMap } from '../support/openedMap';
import { clickOn, openPlayerTable } from '../support/playerTable';
import { GM_TOKENS, TORCH } from '../support/scene';

vi.mock('../../src/canvas/openMap');

const LAMP = { ...TORCH, id: 'lamp', name: 'Lampião', brightRadius: 1, dimRadius: 3, isLit: false };

function showLights(revision: number, lights: object[]): void {
  act(() => { FakeSocket.last.receive({ type: 'view.updated', revision, tokens: GM_TOKENS, lights }); });
}

function readPressedTools(): (string | null)[] {
  const tools = within(screen.getByRole('group', { name: 'Ferramentas' })).getAllByRole('button', { pressed: true });
  return tools.map(({ ariaLabel }) => ariaLabel);
}

describe('lights tool', () => {
  beforeEach(async () => {
    await openGmTable(createOpenedMap());
    await clickOn('Luzes');
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.resetAllMocks();
  });

  it('shows each light with its name, state and range in meters', () => {
    showLights(1, [TORCH, LAMP]);

    const items = within(screen.getByRole('region', { name: 'Luzes' })).getAllByRole('listitem');

    expect(items.map(({ textContent }) => textContent)).toEqual(['TochaAcesa, alcança 12 m', 'LampiãoApagada, alcança 4,5 m']);
    expect(screen.getAllByRole('switch').map(({ ariaChecked }) => ariaChecked)).toEqual(['true', 'false']);
  });

  it('closes the panel when the GM goes back to selecting', async () => {
    const withLights = readPressedTools();

    await clickOn('Selecionar');

    expect([withLights, readPressedTools()]).toEqual([['Luzes'], ['Selecionar']]);
    expect(screen.queryByRole('region', { name: 'Luzes' })).toBeNull();
  });

  it.each([
    { isLit: true, text: 'Tocha: luz apagada.' },
    { isLit: false, text: 'Tocha: luz acesa.' },
  ])('changes a light with isLit = $isLit, and the switch waits for the server', async ({ isLit, text }) => {
    showLights(1, [{ ...TORCH, isLit }]);

    screen.getByRole('switch', { name: 'Tocha' }).click();
    const beforeAnswer = screen.getByRole('switch').ariaChecked;
    const { commandId } = FakeSocket.last.sent[0] as { commandId: string };
    FakeSocket.last.receive({ type: 'command.accepted', commandId });
    showLights(2, [{ ...TORCH, isLit: !isLit }]);

    expect(FakeSocket.last.sent).toMatchObject([{ type: 'light.toggle', lightId: 'torch', isLit: !isLit }]);
    expect([beforeAnswer, screen.getByRole('switch').ariaChecked]).toEqual([String(isLit), String(!isLit)]);
    expect(await screen.findByText(text)).toBeDefined();
  });

  it('blocks the switch while the connection is lost', () => {
    act(() => { FakeSocket.last.end(1006); });

    screen.getByRole('switch', { name: 'Tocha' }).click();

    expect(screen.getByRole('switch').ariaDisabled).toBe('true');
    expect(FakeSocket.last.sent).toEqual([]);
  });

  it('explains that a scene has no lights', () => {
    showLights(1, []);

    expect(screen.getByText('Esta cena não tem luzes.')).toBeDefined();
  });

  it('leaves no light in the provisional panel', () => {
    const panel = within(screen.getByRole('region', { name: 'Mesa' }));

    expect(panel.getByRole('heading', { name: 'Jogadores' })).toBeDefined();
    expect(panel.queryByText(/Luzes|Tocha/)).toBeNull();
  });

  it('does not exist for a player', async () => {
    cleanup();

    await openPlayerTable(createOpenedMap());

    expect(readPressedTools()).toEqual(['Selecionar']);
    expect(screen.queryByRole('button', { name: 'Luzes' })).toBeNull();
  });
});
