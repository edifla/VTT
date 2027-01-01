import { createHash, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import { BlockList } from 'node:net';
import { chooseColor } from '../data/participantColor.js';
import { addParticipant, listParticipants } from '../data/participantData.js';
import type { SetupAttempt } from '../types/SetupAttempt.js';
import type { World } from '../types/World.js';
import { hashPassword } from './passwordService.js';
import { RequestError } from './RequestError.js';
import type { SessionService } from './sessionService.js';

const CODE_BYTES = 16;
const GM_NAME = 'Mestre';
const LOOPBACK_PREFIX = 8;

const serverMachine = new BlockList();
serverMachine.addSubnet('127.0.0.0', LOOPBACK_PREFIX, 'ipv4');
serverMachine.addAddress('::1', 'ipv6');

function isServerMachine(address: string): boolean {
  return serverMachine.check(address, address.includes(':') ? 'ipv6' : 'ipv4');
}

function digest(value: string): Buffer {
  return createHash('sha256').update(value).digest();
}

export class SetupService {
  readonly code = randomBytes(CODE_BYTES).toString('base64url');
  private readonly world: World;
  private readonly sessions: SessionService;

  constructor(world: World, sessions: SessionService) {
    this.world = world;
    this.sessions = sessions;
  }

  isNeeded(): boolean {
    return listParticipants(this.world).every(({ role }) => role !== 'gm');
  }

  async createGm(attempt: SetupAttempt): Promise<string> {
    if (!this.isAllowed(attempt)) throw new RequestError({ code: 'SETUP_NOT_ALLOWED' });
    const passwordHash = await hashPassword(attempt.password);
    if (!this.isNeeded()) throw new RequestError({ code: 'SETUP_NOT_ALLOWED' });
    const id = randomUUID();
    const color = chooseColor('gm', listParticipants(this.world));
    addParticipant(this.world, { id, name: GM_NAME, role: 'gm', color, passwordHash });
    return this.sessions.start({ participantId: id, previousToken: attempt.currentToken });
  }

  private isAllowed({ code, address }: SetupAttempt): boolean {
    return isServerMachine(address) && timingSafeEqual(digest(code), digest(this.code));
  }
}
