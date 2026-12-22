---
name: nodejs
description: Node.js conventions for this repository. Use when writing, changing or reviewing backend code, scripts, environment variables, logging, server startup and shutdown, or when installing dependencies.
---

# Node.js

Read the [typescript skill](../typescript/SKILL.md) too. The [code standards](../../rules/code-standards.md) also apply.

## async/await over callbacks

**Bad**

```ts
readFile(path, 'utf8', (error, content) => {
  if (error) return done(error);
  done(null, content);
});
```

**Good**

```ts
import { readFile } from 'node:fs/promises';

export async function readWorldFile(path: string): Promise<string> {
  return readFile(path, 'utf8');
}
```

- Run independent operations together with `Promise.all`.
- Never leave a promise without `await` or error handling.

## Do not block the event loop

While the event loop is blocked, no player receives updates.

- Never use synchronous APIs such as `readFileSync` while serving requests. They are acceptable only during startup.
- Move heavy calculations, such as bulk compendium import, to `worker_threads`.
- Process large files with streams.

```ts
import { Worker } from 'node:worker_threads';

const IMPORT_WORKER_URL = new URL('./importWorker.js', import.meta.url);

export function importCompendium(filePath: string): Promise<ImportSummary> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(IMPORT_WORKER_URL, { workerData: { filePath } });
    worker.once('message', resolve);
    worker.once('error', reject);
    worker.once('exit', () => reject(new Error('Import worker stopped without a result')));
  });
}
```

For work that repeats often, reuse workers in a pool instead of creating one per call.

## Environment variables

Keep them in `.env` and load them with `dotenv`. Read `process.env` in a single file and fail at startup when a required variable is missing.

```ts
import 'dotenv/config';

const DEFAULT_PORT = '3000';

function readRequired(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable: ${name}`);
  return value;
}

export const environment = {
  port: Number(process.env.PORT ?? DEFAULT_PORT),
  worldsPath: readRequired('WORLDS_PATH'),
  rulesApiKey: process.env.RULES_API_KEY,
};
```

- Commit `.env.example` and never `.env`.
- Add every new variable to `.env.example` in the same pull request.
- The rules assistant is optional, so `RULES_API_KEY` must not be required.

## Logging

Log with `console.log` and `console.error`, but only inside the central adapter. The rest of the code imports `logger`.

```ts
function format(level: string, message: string): string {
  return `${new Date().toISOString()} ${level} ${message}`;
}

export const logger = {
  info(message: string): void {
    console.log(format('INFO', message));
  },
  error(message: string, cause?: unknown): void {
    console.error(format('ERROR', message), cause ?? '');
  },
};
```

Never log API keys, passwords, session tokens or the content of `.env`.

## Graceful shutdown

When the process receives `SIGINT` or `SIGTERM`, stop accepting connections, close the sockets, finish pending writes and then exit. Without this, closing the server can lose the last changes of a session.

```ts
const SHUTDOWN_TIMEOUT_MS = 10_000;

function closeServer(server: Server): Promise<void> {
  return new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
}

async function shutdown(dependencies: ShutdownDependencies): Promise<void> {
  setTimeout(() => process.exit(1), SHUTDOWN_TIMEOUT_MS).unref();
  try {
    const serverClosed = closeServer(dependencies.server);
    dependencies.closeSockets();
    await serverClosed;
    await dependencies.flushPendingWrites();
    process.exit(0);
  } catch (error) {
    logger.error('Shutdown failed', error);
    process.exit(1);
  }
}

export function registerShutdown(dependencies: ShutdownDependencies): void {
  process.once('SIGINT', () => void shutdown(dependencies));
  process.once('SIGTERM', () => void shutdown(dependencies));
}
```

`server.close` waits for open connections, so the sockets must be closed for it to finish.

## Dependencies

- Use **npm**. Do not use Yarn, pnpm or Bun, and do not commit their lock files.
- Always commit `package-lock.json`.
- Use `npm ci` in CI and `npm install <package>` only to add or update a dependency.
- Before adding a library, check whether Node.js or an existing dependency already does the job. Check its maintenance and license too.

## Circular references

Two modules never import each other, directly or through others. A cycle usually shows that a shared piece belongs in a third module.

**Bad**

```text
combatService.ts  →  characterService.ts  →  combatService.ts
```

**Good**

```text
combatService.ts     →  armorClass.ts
characterService.ts  →  armorClass.ts
```

Enforce it with the ESLint rule `import/no-cycle`.

## Input and errors

- Validate everything that arrives by HTTP or WebSocket before passing it to a service. Never trust the player's client.
- Build file paths only from validated ids, so that a request cannot reach files outside the world folder.
- Throw specific errors in services and translate them to HTTP or WebSocket responses in the protocol layer.
- Never send stack traces to the client.

## Writing worlds to disk

Write to a temporary file in the same folder and rename it. A crash during the write then leaves the previous file intact.

```ts
export async function writeJsonAtomically(path: string, value: object): Promise<void> {
  const temporaryPath = `${path}.${randomUUID()}.tmp`;
  await writeFile(temporaryPath, JSON.stringify(value), 'utf8');
  await rename(temporaryPath, path);
}
```

Queue writes to the same file, so that an older state never replaces a newer one.

## Checklist

- [ ] No synchronous or heavy work in the request path
- [ ] New variables are in `.env.example`
- [ ] Logs go through `logger`
- [ ] `package-lock.json` is up to date
- [ ] No circular imports
- [ ] Input is validated at the boundary
