import { describe, expect, it } from 'vitest';
import { PresenceService } from '../../../src/services/presenceService.js';

describe('PresenceService', () => {
  it('shows a participant as connected only while connected', () => {
    const presence = new PresenceService();
    const before = presence.isConnected('ana');
    presence.connect('ana');
    const during = presence.isConnected('ana');

    presence.disconnect('ana');

    expect([before, during, presence.isConnected('ana')]).toEqual([false, true, false]);
  });

  it('keeps a participant connected while one of two tabs is open', () => {
    const presence = new PresenceService();
    presence.connect('ana');
    presence.connect('ana');

    presence.disconnect('ana');

    expect(presence.isConnected('ana')).toBe(true);
  });
});
