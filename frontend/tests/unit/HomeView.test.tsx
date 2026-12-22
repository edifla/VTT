import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { HomeView } from '../../src/view/HomeView';

describe('HomeView', () => {
  afterEach(cleanup);

  it('introduces the application', () => {
    render(<HomeView />);

    const heading = screen.getByRole('heading', { level: 1 });

    expect(heading.textContent).toBe('VTT');
  });
});
