import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TokenOverlay } from '../../src/components/TokenOverlay';
import { createOpenedMap } from '../support/openedMap';
import { GOBLIN, WARRIOR } from '../support/scene';

const CONTROLS = {
  selectedId: 'warrior', announcement: '', select: vi.fn(), selectOnMap: vi.fn(), move: vi.fn(), assign: vi.fn(), toggleLight: vi.fn(), handleKeyDown: vi.fn(),
};

function renderOverlay(isGm: boolean): HTMLElement {
  render(<TokenOverlay camera={createOpenedMap().camera} tokens={[WARRIOR, GOBLIN]} isGm={isGm} controls={CONTROLS} onOpenMenu={vi.fn()} />);
  return screen.getByRole('application', { name: 'Vista do mapa' });
}

function readHelp(isGm: boolean): string | null | undefined {
  renderOverlay(isGm);
  return document.getElementById('map-help')?.textContent;
}

describe('TokenOverlay', () => {
  afterEach(cleanup);

  it.each([
    { role: 'the GM', isGm: true, names: ['Guerreira, coluna 8, linha 5', 'Goblin, coluna 13, linha 5'] },
    { role: 'a player', isGm: false, names: ['Guerreira, coluna 8, linha 5'] },
  ])('has a button for each token that $role can move, and the name of all', ({ isGm, names }) => {
    renderOverlay(isGm);

    expect(screen.getAllByRole('button').map(({ ariaLabel }) => ariaLabel)).toEqual(names);
    expect(['Guerreira', 'Goblin'].map((name) => screen.getByText(name).textContent)).toEqual(['Guerreira', 'Goblin']);
  });

  it('places the tokens in scene pixels and follows the camera with one transform', () => {
    const layer = renderOverlay(true);

    const place = screen.getByRole('button', { name: /^Guerreira/ }).parentElement;
    expect(place?.style.translate).toBe('560px 320px');
    expect(layer.querySelector('div')?.style.transform).toBe('matrix(0.5, 0, 0, 0.5, -5, -10)');
  });

  it('tells only the GM how to open the menu', () => {
    const gmHelp = readHelp(true);
    cleanup();

    const playerHelp = readHelp(false);

    expect(gmHelp).toContain('Shift+F10');
    expect(playerHelp).not.toContain('Shift+F10');
  });
});
