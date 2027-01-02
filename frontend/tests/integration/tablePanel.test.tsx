import { cleanup, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createOpenedMap } from '../support/openedMap';
import { openGmTable } from '../support/gmTable';
import { clickOn, openPlayerTable } from '../support/playerTable';

vi.mock('../../src/canvas/openMap');

const TABS = ['Mesa', 'Ajustes'];
const map = createOpenedMap();
const leave = vi.fn();

function readOpenTabs(): (string | null)[] {
  return TABS.map((name) => screen.getByRole('button', { name }).getAttribute('aria-expanded'));
}

function readTitle(): string | null | undefined {
  return screen.queryByRole('region', { name: /^(Mesa|Ajustes)$/ })?.querySelector('h2')?.textContent;
}

describe('panel of the table', () => {
  beforeEach(() => openGmTable(map, leave));

  afterEach(() => {
    cleanup();
    localStorage.clear();
    vi.unstubAllGlobals();
    vi.resetAllMocks();
  });

  it('collapses the panel when its own tab is clicked, and opens it in the clicked tab', async () => {
    await clickOn('Mesa');
    const collapsed = [readTitle(), readOpenTabs()];

    await clickOn('Ajustes');

    expect(collapsed).toEqual([undefined, ['false', 'false']]);
    expect([readTitle(), readOpenTabs()]).toEqual(['Ajustes', ['false', 'true']]);
  });

  it('opens the panel again in the tab where it was', async () => {
    await clickOn('Ajustes');
    await clickOn('Recolher o painel');

    await clickOn('Abrir o painel');

    expect(readTitle()).toBe('Ajustes');
  });

  it('keeps the panel collapsed the next time the table opens', async () => {
    await clickOn('Recolher o painel');
    cleanup();

    await openGmTable(map, leave);

    expect(readOpenTabs()).toEqual(['false', 'false']);
  });

  it('tells the map how much space the panel takes', async () => {
    await clickOn('Recolher o painel');

    const margins = map.update.mock.calls.map(([input]: { margins: object }[]) => input?.margins);
    expect([margins.at(0), margins.at(-1)]).toEqual([{ left: 68, right: 388 }, { left: 68, right: 68 }]);
  });

  it('offers a player only the tab that has something for them', async () => {
    cleanup();

    await openPlayerTable(map, leave);

    expect(screen.queryByRole('button', { name: 'Mesa' })).toBeNull();
    expect(readTitle()).toBe('Ajustes');
  });

  it('shows who the participant is and lets them leave', async () => {
    await clickOn('Ajustes');
    await clickOn('Sair da mesa');

    expect(screen.getByText('Mestre')).toBeDefined();
    expect(screen.getByText('Você conduz esta mesa.')).toBeDefined();
    expect(leave).toHaveBeenCalledOnce();
  });
});
