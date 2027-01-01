import { describe, expect, it } from 'vitest';
import { createServices } from '../../../src/services/createServices.js';
import { connectWithSession } from '../../support/connections.js';
import { ANA } from '../../support/participants.js';
import { createTableWorld, GM_ACTOR } from '../../support/scene.js';

const BIA = { ...ANA, id: 'bia', name: 'Bia' };

function moveGoblin(row: number) {
  return { type: 'token.move', commandId: 'c1', tokenId: 'goblin', position: { column: 15, row } } as const;
}

describe('ViewService', () => {
  it('starts with the scene and the view, without the tokens in the scene', () => {
    const services = createServices(createTableWorld());
    const ana = connectWithSession(services, 'ana');
    ana.messages.length = 0;

    services.views.welcome(ana);

    expect(ana.messages).toMatchObject([
      { type: 'scene.loaded', scene: { id: 'example', columns: 20, rows: 15, metersPerSquare: 1.5 } },
      { type: 'view.updated', revision: 0, tokens: [{ id: 'warrior' }] },
    ]);
    expect(ana.messages[0]).not.toHaveProperty('scene.tokens');
    expect(ana.messages[0]).not.toHaveProperty('scene.lights');
  });

  it('tells nothing, not even a new revision, about a movement out of sight', () => {
    const services = createServices(createTableWorld());
    const gm = connectWithSession(services, 'gm');
    const ana = connectWithSession(services, 'ana');
    [gm, ana].forEach((connection) => { services.views.welcome(connection); });
    const before = ana.messages.length;

    services.commands.execute(GM_ACTOR, moveGoblin(5));
    services.views.refresh();

    expect(gm.messages.at(-1)).toMatchObject({ type: 'view.updated', revision: 1 });
    expect(ana.messages).toHaveLength(before);
  });

  it('counts the revisions of each connection', () => {
    const services = createServices(createTableWorld({ warrior: 'ana' }, [BIA]));
    const gm = connectWithSession(services, 'gm');
    services.views.welcome(gm);
    [5, 6].forEach((row) => {
      services.commands.execute(GM_ACTOR, moveGoblin(row));
      services.views.refresh();
    });
    const bia = connectWithSession(services, 'bia');

    services.views.welcome(bia);

    expect(gm.messages.filter(({ type }) => type === 'view.updated')).toMatchObject([
      { revision: 0 }, { revision: 1 }, { revision: 2 },
    ]);
    expect(bia.messages.at(-1)).toMatchObject({ revision: 0, tokens: [] });
  });
});
