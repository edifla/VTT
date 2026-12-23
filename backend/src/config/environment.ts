import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from 'dotenv';
import type { Environment } from '../types/Environment.js';

const DEFAULT_PORT = '3000';
const HIGHEST_PORT = 65_535;
const DEFAULT_WORLDS_PATH = 'worlds';
const REPOSITORY_ROOT = fileURLToPath(new URL('../../..', import.meta.url));
const ENVIRONMENT_FILE = join(REPOSITORY_ROOT, '.env');

export class InvalidEnvironmentError extends Error {}

function parsePort(value: string): number {
  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > HIGHEST_PORT) {
    throw new InvalidEnvironmentError(`PORT must be an integer from 1 to ${HIGHEST_PORT}, but it is "${value}"`);
  }
  return port;
}

function parseWorldsPath(value: string): string {
  if (value.trim() === '') throw new InvalidEnvironmentError('WORLDS_PATH cannot be empty');
  return resolve(REPOSITORY_ROOT, value);
}

export function parseEnvironment(variables: NodeJS.ProcessEnv): Environment {
  return {
    port: parsePort(variables.PORT ?? DEFAULT_PORT),
    worldsPath: parseWorldsPath(variables.WORLDS_PATH ?? DEFAULT_WORLDS_PATH),
  };
}

export function loadEnvironment(path: string = ENVIRONMENT_FILE): Environment {
  config({ path, quiet: true });
  return parseEnvironment(process.env);
}
