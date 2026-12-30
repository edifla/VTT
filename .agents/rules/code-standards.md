# Code standards

These rules apply to all code in the repository, backend and frontend.

| Rule | Limit |
| --- | --- |
| Lines per class or file (`.ts`, `.tsx`) | 100 |
| Lines per function or method | 30 |
| Nested `if`/`else` levels | 3 |
| Parameters per function or method | 3 |

## Comments

Do not write comments. Use clear names and small functions instead. The only exception is code that cannot explain itself, such as a complex regular expression.

**Bad**

```ts
// Checks if the character is alive
function check(c: Character): boolean {
  // Hit points must be above zero
  return c.hitPoints > 0;
}
```

**Good**

```ts
function isConscious(character: Character): boolean {
  return character.hitPoints > 0;
}
```

**Allowed**

```ts
// Matches dice formulas such as "2d6+3": dice count, sides and optional modifier.
const DICE_FORMULA = /^(\d+)d(\d+)([+-]\d+)?$/;
```

## Classes and files: 100 lines at most

When a file approaches the limit, split it by responsibility. Do not split it into arbitrary parts such as `combat2.ts`.

**Bad**

```text
services/
└── combatService.ts        340 lines: initiative, attacks, damage and conditions
```

**Good**

```text
services/combat/
├── initiativeService.ts     60 lines
├── attackService.ts         85 lines
├── damageService.ts         70 lines
└── conditionService.ts      55 lines
```

## Functions and methods: 30 lines at most

When the behavior needs more, extract each step into a function with its own name.

**Bad**

```ts
async function equipItem(request: EquipRequest): Promise<Character> {
  const character = await findCharacter(request.characterId);
  const item = character.inventory.find((entry) => entry.id === request.itemId);
  if (!item) throw new ItemNotFoundError(request.itemId);
  if (item.slot !== request.slot) throw new InvalidSlotError(request.slot);
  const equipment = { ...character.equipment, [request.slot]: item.id };
  const armorBonus = character.inventory
    .filter((entry) => Object.values(equipment).includes(entry.id))
    .reduce((highest, entry) => Math.max(highest, entry.armorBonus), 0);
  const updated = { ...character, equipment, armorBonus };
  await saveCharacter(updated);
  return updated;
}
```

**Good**

```ts
async function equipItem(request: EquipRequest): Promise<Character> {
  const character = await findCharacter(request.characterId);
  const item = findEquippableItem(character, request);
  const updated = applyEquipment(character, item);
  await saveCharacter(updated);
  return updated;
}
```

The first version is still under 30 lines, but it already mixes validation, calculation and persistence. Split at that point rather than waiting for the limit.

## Nesting: guard clauses and early return

Never nest more than 3 `if`/`else` levels. Prefer guard clauses, which handle the exceptions first and leave the main path without indentation.

**Bad**

```ts
function canMoveToken(user: User, token: Token, scene: Scene): boolean {
  if (user.role !== 'gm') {
    if (!scene.isPaused) {
      if (token.ownerId === user.id) {
        return true;
      } else {
        return false;
      }
    } else {
      return false;
    }
  } else {
    return true;
  }
}
```

**Good**

```ts
function canMoveToken(user: User, token: Token, scene: Scene): boolean {
  if (user.role === 'gm') return true;
  if (scene.isPaused) return false;
  return token.ownerId === user.id;
}
```

## Parameters: 3 at most

When a function needs more, group them in a parameter object with its own type.

**Bad**

```ts
function createLight(x: number, y: number, brightRadius: number, dimRadius: number, color: string): Light {
  return { x, y, brightRadius, dimRadius, color };
}
```

**Good**

```ts
function createLight(options: LightOptions): Light {
  return { ...options, id: createId() };
}
```

A parameter object also removes unnamed arguments from the call: `createLight({ x: 4, y: 7, brightRadius: 20, dimRadius: 40, color: 'orange' })`.

## Blank lines

Do not leave blank lines inside functions and methods. If you feel the need to separate blocks, extract a function. Between class members, functions and other top-level declarations, use one blank line.

**Bad**

```ts
function getAbilityModifier(score: number): number {
  const difference = score - BASE_ABILITY_SCORE;

  const modifier = Math.floor(difference / POINTS_PER_MODIFIER);

  return modifier;
}
```

**Good**

```ts
function getAbilityModifier(score: number): number {
  return Math.floor((score - BASE_ABILITY_SCORE) / POINTS_PER_MODIFIER);
}

function formatModifier(modifier: number): string {
  return modifier >= 0 ? `+${modifier}` : `${modifier}`;
}
```

Tests are the only exception: see [tests.md](tests.md#structure-arrange-act-assert).

## Magic numbers and strings

Extract literals into constants whose names explain the concept.

**Bad**

```ts
function isCriticalThreat(naturalRoll: number, weapon: Weapon): boolean {
  return naturalRoll >= (weapon.threatRange ?? 20);
}
```

**Good**

```ts
const DEFAULT_THREAT_RANGE = 20;

function isCriticalThreat(naturalRoll: number, weapon: Weapon): boolean {
  return naturalRoll >= (weapon.threatRange ?? DEFAULT_THREAT_RANGE);
}
```

Literals checked by a union type, such as `user.role === 'gm'`, do not need a constant: the compiler already rejects a wrong value.

## Declare variables close to their use

**Bad**

```ts
async function startCombat(sceneId: string): Promise<Combat> {
  const startedAt = Date.now();
  const scene = await findScene(sceneId);
  if (scene.tokens.length === 0) throw new EmptySceneError(sceneId);
  const combatants = scene.tokens.map((token) => rollInitiative(token));
  return saveCombat({ sceneId, combatants, startedAt });
}
```

**Good**

```ts
async function startCombat(sceneId: string): Promise<Combat> {
  const scene = await findScene(sceneId);
  if (scene.tokens.length === 0) throw new EmptySceneError(sceneId);
  const combatants = scene.tokens.map((token) => rollInitiative(token));
  const startedAt = Date.now();
  return saveCombat({ sceneId, combatants, startedAt });
}
```

## Secrets

Never put sensitive data, such as API keys, tokens or passwords, in the code. Keep it in a `.env` file outside version control.

**Bad**

```ts
const rulesClient = createRulesClient({ apiKey: 'sk-live-1234567890' });
```

**Good**

```ts
const rulesClient = createRulesClient({ apiKey: environment.rulesApiKey });
```

- `.env` is listed in `.gitignore`. `.env.example` is committed, with the variable names and no real values.
- Never read a secret in the frontend. Everything bundled for the browser is visible to players, including variables exposed by the build tool.
- Never write secrets to logs, error messages or test fixtures.
- If a secret is committed, revoke it. Removing it in a later commit is not enough.

## Enforcement

`packages/eslint-config` enforces these standards as errors, so that they do not depend on review. Comments that disable rules are ignored. The only source code outside the lint is `.claude/skills/impeccable`, which is third-party.

| Standard | ESLint rule |
| --- | --- |
| File length | `max-lines` (100) |
| Function length | `max-lines-per-function` (30) |
| Nesting | `max-depth` (3), `no-else-return` |
| Parameters | `max-params` (3) |
| Magic numbers | `@typescript-eslint/no-magic-numbers`, which accepts -1, 0 and 1 |
| Function length in tests | `vtt/max-test-lines` (30), which skips `describe` |
| Environment variables | `no-restricted-properties` for `process.env` |
| Undeclared dependencies | `import-x/no-extraneous-dependencies` |

Comments, blank lines inside functions and variable placement are checked in code review.
