import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppView } from '../../src/view/AppView';
import { readBodies, refuse, stubServer } from '../support/server';

const NEEDS_SETUP = (): Response => Response.json({ needsSetup: true, participants: [] });

async function fillPasswords(password: string, repeated: string): Promise<void> {
  await userEvent.type(await screen.findByLabelText('Senha do mestre'), password);
  await userEvent.type(screen.getByLabelText('Repita a senha'), repeated);
  await userEvent.click(screen.getByRole('button', { name: 'Definir senha e entrar' }));
}

describe('first setup', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    window.location.hash = '';
  });

  it('sets the password with the code of the address, removes it and enters', async () => {
    window.location.hash = '#setup=abc';
    const answers: Record<string, () => Response> = {
      'GET /api/entry': NEEDS_SETUP,
      'GET /api/players': () => Response.json([]),
      'POST /api/setup': () => {
        answers['GET /api/session'] = () => Response.json({ id: 'gm', name: 'Mestre', role: 'gm' });
        return new Response(null, { status: 204 });
      },
    };
    const send = stubServer(answers);
    render(<AppView />);

    await fillPasswords('tocha acesa', 'tocha acesa');

    expect(await screen.findByRole('heading', { name: 'Jogadores' })).toBeDefined();
    expect(readBodies(send, 'POST')).toEqual([{ code: 'abc', password: 'tocha acesa' }]);
    expect(window.location.hash).toBe('');
  });

  it('does not send two different passwords', async () => {
    window.location.hash = '#setup=abc';
    const send = stubServer({ 'GET /api/entry': NEEDS_SETUP });
    render(<AppView />);

    await fillPasswords('tocha acesa', 'tocha apagada');

    expect(await screen.findByText('As senhas não são iguais.')).toBeDefined();
    expect(readBodies(send, 'POST')).toEqual([]);
  });

  it('explains a code that is no longer valid and keeps it in the address', async () => {
    window.location.hash = '#setup=old';
    stubServer({ 'GET /api/entry': NEEDS_SETUP, 'POST /api/setup': () => refuse(403, 'SETUP_NOT_ALLOWED') });
    render(<AppView />);

    await fillPasswords('tocha acesa', 'tocha acesa');

    expect(await screen.findByText(/Este endereço não vale mais/)).toBeDefined();
    expect(window.location.hash).toBe('#setup=old');
  });

  it('points to the terminal when the address has no code', async () => {
    stubServer({ 'GET /api/entry': NEEDS_SETUP });

    render(<AppView />);

    expect(await screen.findByText(/abra o endereço completo que aparece no terminal/)).toBeDefined();
    expect(screen.queryByLabelText('Senha do mestre')).toBeNull();
  });
});
