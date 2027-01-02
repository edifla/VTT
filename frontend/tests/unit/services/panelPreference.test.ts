import { afterEach, describe, expect, it, vi } from 'vitest';
import { isPanelInitiallyOpen, rememberPanel } from '../../../src/services/panelPreference';

describe('panelPreference', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('starts open when nothing was chosen', () => {
    expect(isPanelInitiallyOpen()).toBe(true);
  });

  it.each([{ isOpen: true, stored: 'open' }, { isOpen: false, stored: 'collapsed' }])('remembers the panel as $stored', ({ isOpen, stored }) => {
    rememberPanel(isOpen);

    expect(localStorage.getItem('vtt.panel')).toBe(stored);
    expect(isPanelInitiallyOpen()).toBe(isOpen);
  });

  it('starts open and does not fail when the browser blocks the storage', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new DOMException('Blocked', 'SecurityError'); });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new DOMException('Blocked', 'SecurityError'); });

    const isRemembered = rememberPanel(false);

    expect(isRemembered).toBe(false);
    expect(isPanelInitiallyOpen()).toBe(true);
  });
});
