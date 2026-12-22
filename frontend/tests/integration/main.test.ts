import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

describe('main', () => {
  beforeEach(() => {
    vi.resetModules();
    document.body.innerHTML = '';
  });

  it('renders the application in the page', async () => {
    document.body.innerHTML = '<div id="root"></div>';

    await import('../../src/main');

    expect(await screen.findByRole('heading', { name: 'VTT' })).toBeDefined();
  });

  it('fails clearly when the page has no root element', async () => {
    const start = import('../../src/main');

    await expect(start).rejects.toThrow('Element #root not found');
  });
});
