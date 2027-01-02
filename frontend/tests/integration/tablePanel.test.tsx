import { cleanup, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createOpenedMap } from '../support/openedMap';
import { openGmTable } from '../support/gmTable';
import { clickOn, openPlayerTable } from '../support/playerTable';

vi.mock('../../src/canvas/openMap');

const map = createOpenedMap();
const leave = vi.fn();

function readPanel(): [boolean, string | null] {
  const isShown = screen.queryByRole('region', { name: 'Ajustes' }) !== null;
  return [isShown, screen.getByRole('button', { name: 'Ajustes' }).ariaExpanded];
}

function readTabs(): (string | null)[] {
  return [...screen.getByRole('group', { name: 'Abas do painel' }).querySelectorAll('button')].map(({ ariaLabel }) => ariaLabel);
}

describe('panel of the table', () => {
  beforeEach(() => openGmTable(map, leave));

  afterEach(() => {
    cleanup();
    localStorage.clear();
    vi.unstubAllGlobals();
    vi.resetAllMocks();
  });

  it('collapses the panel when its own tab is clicked, and opens it again', async () => {
    await clickOn('Ajustes');
    const collapsed = readPanel();

    await clickOn('Ajustes');

    expect([collapsed, readPanel()]).toEqual([[false, 'false'], [true, 'true']]);
  });

  it('collapses and opens the panel with the button below the tabs', async () => {
    await clickOn('Recolher o painel');
    const collapsed = readPanel();

    await clickOn('Abrir o painel');

    expect([collapsed, readPanel()]).toEqual([[false, 'false'], [true, 'true']]);
  });

  it('keeps the panel collapsed the next time the table opens', async () => {
    await clickOn('Recolher o painel');
    cleanup();

    await openGmTable(map, leave);

    expect(readPanel()).toEqual([false, 'false']);
  });

  it('tells the map how much space the panel takes', async () => {
    await clickOn('Recolher o painel');

    const margins = map.update.mock.calls.map(([input]: { margins: object }[]) => input?.margins);
    expect([margins.at(0), margins.at(-1)]).toEqual([{ left: 68, right: 388 }, { left: 68, right: 68 }]);
  });

  it('has only the settings tab, for the GM and for a player', async () => {
    const tabsOfGm = readTabs();
    cleanup();

    await openPlayerTable(map, leave);

    expect([tabsOfGm, readTabs()]).toEqual([['Ajustes', 'Recolher o painel'], ['Ajustes', 'Recolher o painel']]);
  });

  it('shows who the participant is and lets them leave', async () => {
    await clickOn('Sair da mesa');

    expect(screen.getByRole('region', { name: 'Ajustes' }).textContent).toContain('MestreVocê conduz esta mesa.');
    expect(leave).toHaveBeenCalledOnce();
  });
});
