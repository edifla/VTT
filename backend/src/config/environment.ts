import { fileURLToPath } from 'node:url';
import { config } from 'dotenv';
import type { Environment } from '../types/Environment.js';

const DEFAULT_PORT = '3000';
const HIGHEST_PORT = 65_535;
const ENVIRONMENT_FILE = fileURLToPath(new URL('../../../.env', import.meta.url));

export class InvalidEnvironmentError extends Error {}

function parsePort(value: string): number {
  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > HIGHEST_PORT) {
    throw new InvalidEnvironmentError(`PORT must be an integer from 1 to ${HIGHEST_PORT}, but it is "${value}"`);
  }
  return port;
}

export function parseEnvironment(variables: NodeJS.ProcessEnv): Environment {
  return { port: parsePort(variables.PORT ?? DEFAULT_PORT) };
}

export function loadEnvironment(path: string = ENVIRONMENT_FILE): Environment {
  config({ path, quiet: true });
  return parseEnvironment(process.env);
}
