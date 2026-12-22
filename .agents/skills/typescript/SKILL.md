---
name: typescript
description: TypeScript and JavaScript conventions for this repository. Use when writing, changing or reviewing any .ts, .tsx or .js file, in the backend, frontend, shared packages or tests.
---

# TypeScript and JavaScript

The [code standards](../../rules/code-standards.md) also apply.

## const over let, never var

Use `let` only when the value is really reassigned. Often a function or an array method removes the need.

**Bad**

```ts
let total = 0;
for (const item of items) {
  total += item.weight;
}
```

**Good**

```ts
const total = items.reduce((sum, item) => sum + item.weight, 0);
```

## Strict comparison

Always use `===` and `!==`. Never use `==` or `!=`.

```ts
if (token.ownerId === user.id) return true;
```

## Never use any

Use the real type. When the shape is unknown, use `unknown` and check it before use.

**Bad**

```ts
function readName(payload: any): string {
  return payload.name;
}
```

**Good**

```ts
function readName(payload: unknown): string {
  if (typeof payload !== 'object' || payload === null) throw new InvalidPayloadError();
  if (!('name' in payload) || typeof payload.name !== 'string') throw new InvalidPayloadError();
  return payload.name;
}
```

- `JSON.parse` and `response.json()` return `any`. Assign the result to `unknown` and validate it.
- Do not silence the compiler with `as`, `!` or `@ts-ignore`. Fix the type.

## Arrow functions in callbacks only

Declare the main functions of a file with `function`. Use arrow functions for callbacks, such as in `map`, `filter` and `reduce`.

**Bad**

```ts
export const getEquippedItems = (character: Character): Item[] => {
  return character.inventory.filter(function (item) {
    return item.isEquipped;
  });
};
```

**Good**

```ts
export function getEquippedItems(character: Character): Item[] {
  return character.inventory.filter((item) => item.isEquipped);
}
```

## Ternaries without nesting

Use a ternary only to choose between two values. With more cases, use guard clauses or a lookup object.

**Bad**

```ts
const label = hitPoints > 0 ? 'Consciente' : hitPoints === 0 ? 'Incapacitado' : 'Morrendo';
```

**Good**

```ts
function getHealthLabel(hitPoints: number): string {
  if (hitPoints > 0) return 'Consciente';
  if (hitPoints === 0) return 'Incapacitado';
  return 'Morrendo';
}
```

## Type parameters and returns

Always type parameters and returns that involve objects. Declare each type in its own file in `types/`.

**Bad**

```ts
export function moveToken(token, position) {
  return { ...token, position };
}
```

**Good**

```ts
export function moveToken(token: Token, position: GridPosition): Token {
  return { ...token, position };
}
```

React components are the exception for returns: type the props and let the return be inferred.

## Run the linter after every task

Run `npm run lint` and `npm run typecheck` whenever you finish a task, and fix every error and warning. Never disable a rule to make it pass.

## Other practices

### Do not mutate parameters

Return a new object. Unexpected mutation is hard to trace in synchronized state.

```ts
export function addCondition(character: Character, condition: Condition): Character {
  return { ...character, conditions: [...character.conditions, condition] };
}
```

### Use ?? for default values

`||` also replaces `0` and `''`, which are valid values.

```ts
const temporaryHitPoints = character.temporaryHitPoints ?? 0;
```

### Model states with discriminated unions

They make invalid combinations impossible, such as an error together with data.

```ts
export type CharacterState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; character: Character };
```

### Prefer union types to enum

```ts
export type VisionType = 'normal' | 'lowLight' | 'darkvision';
```

### Imports and exports

- Use named exports. Use a default export only when a tool requires it, such as a configuration file.
- Import types with `import type`.

### Errors

- Throw instances of `Error` or its subclasses, never strings.
- Never leave an empty `catch`. Handle the error, or let it propagate.

### Names

- Booleans start with `is`, `has`, `can` or `should`.
- Functions start with a verb.
- Avoid abbreviations, except common PF1e terms such as `cmb` and `cmd`.

## Compiler options

Keep these enabled in `tsconfig.json`:

```json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "exactOptionalPropertyTypes": true
  }
}
```

## ESLint rules

| Practice | Rule |
| --- | --- |
| `const` over `let` | `prefer-const` |
| No `var` | `no-var` |
| Strict comparison | `eqeqeq` |
| No `any` | `@typescript-eslint/no-explicit-any`, `@typescript-eslint/no-unsafe-assignment` |
| Function declarations | `func-style` with `declaration` |
| Arrow callbacks | `prefer-arrow-callback` |
| No nested ternary | `no-nested-ternary` |
| Handled promises | `@typescript-eslint/no-floating-promises` |
| Type imports | `@typescript-eslint/consistent-type-imports` |
