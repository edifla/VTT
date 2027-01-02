const KEY = 'vtt.panel';
const OPEN = 'open';
const COLLAPSED = 'collapsed';

function readChoice(): string | null {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function isPanelInitiallyOpen(): boolean {
  return readChoice() !== COLLAPSED;
}

export function rememberPanel(isOpen: boolean): boolean {
  try {
    window.localStorage.setItem(KEY, isOpen ? OPEN : COLLAPSED);
    return true;
  } catch {
    return false;
  }
}
