import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import type { ScryptCost } from '../types/ScryptCost.js';

const COST: ScryptCost = { cost: 16_384, blockSize: 8, parallelization: 5 };
const LARGEST_MEMORY_BYTES = 33_554_432;
const SALT_BYTES = 16;
const KEY_BYTES = 32;
const ENCODING = 'base64url';

// Matches "scrypt$cost$blockSize$parallelization$salt$key", with salt and key in base64url.
const STORED_PASSWORD = /^scrypt\$(\d+)\$(\d+)\$(\d+)\$([\w-]+)\$([\w-]+)$/;

function deriveKey(password: string, salt: Buffer, cost: ScryptCost): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password.normalize(), salt, KEY_BYTES, { ...cost, maxmem: LARGEST_MEMORY_BYTES }, (error, key) => {
      if (error) reject(error);
      else resolve(key);
    });
  });
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SALT_BYTES);
  const key = await deriveKey(password, salt, COST);
  const { cost, blockSize, parallelization } = COST;
  return ['scrypt', cost, blockSize, parallelization, salt.toString(ENCODING), key.toString(ENCODING)].join('$');
}

export async function isPasswordCorrect(password: string, stored: string): Promise<boolean> {
  const [, cost, blockSize, parallelization, salt, key] = STORED_PASSWORD.exec(stored) ?? [];
  if (!salt || !key) throw new Error('A stored password is damaged');
  const expected = Buffer.from(key, ENCODING);
  const actual = await deriveKey(password, Buffer.from(salt, ENCODING), {
    cost: Number(cost),
    blockSize: Number(blockSize),
    parallelization: Number(parallelization),
  });
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
