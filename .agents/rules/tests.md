# Tests

**Critical rule: all code must be covered by automated tests. Never ignore this rule.** A task without tests is not done.

- Minimum coverage is **80%** for lines, functions, branches and statements, in the backend and in the frontend separately.
- Use **Vitest** for unit and integration tests and **Playwright** for E2E tests.
- Coverage is the floor, not the goal. A test that runs code without checking its result does not count.

## What to test first

Start with what hurts most when it breaks.

| Priority | Examples in this project |
| --- | --- |
| Critical | Permissions, PF1e rule calculations, saving worlds, state synchronization, what each player can see |
| High | Character creation, equipping items, combat turns, spending limit of the rules assistant |
| Normal | Compendium search, portrait editor, scene audio |
| Low | Purely visual preferences |

Hidden information deserves special care: a player must never receive data about secret doors, hidden tokens or GM notes, even if the interface does not show it.

## FIRST

### Fast

Prefer tests that run in milliseconds. Replace slow or external dependencies, such as disk, network and AI calls, with stubs.

```ts
it('returns the cached answer without calling the rules service', async () => {
  const askRulesService = vi.fn();
  const cache = new Map([['What is flanking?', 'A +2 bonus on melee attacks']]);
  const judge = createRulesJudge({ askRulesService, cache });

  const answer = await judge.ask('What is flanking?');

  expect(answer).toBe('A +2 bonus on melee attacks');
  expect(askRulesService).not.toHaveBeenCalled();
});
```

### Independent

No test depends on another one or on the execution order. Each test creates its own data.

**Bad**

```ts
const character = createCharacter({ hitPoints: 10 });

it('takes damage', () => {
  character.takeDamage(4);
  expect(character.hitPoints).toBe(6);
});

it('heals', () => {
  character.heal(2);
  expect(character.hitPoints).toBe(8);
});
```

**Good**

```ts
it('recovers hit points when healed', () => {
  const character = createCharacter({ hitPoints: 6, maxHitPoints: 10 });

  character.heal(2);

  expect(character.hitPoints).toBe(8);
});
```

### Repeatable

The same test always gives the same result. Control dice, clock and generated ids: inject them or replace them.

```ts
it('adds the modifier to the rolled die', () => {
  const rollDie = vi.fn().mockReturnValue(14);

  const result = rollCheck({ modifier: 5, rollDie });

  expect(result.total).toBe(19);
});
```

### Self-validating

The test itself must fail when the behavior is wrong. Assert returned values, state changes and errors precisely.

**Bad**

```ts
it('resolves the attack', () => {
  const result = resolveAttack({ naturalRoll: 1, bonus: 30, armorClass: 15 });
  expect(result).toBeDefined();
});
```

**Good**

```ts
it('misses on a natural 1 even when the total beats the armor class', () => {
  const attack = { naturalRoll: 1, bonus: 30, armorClass: 15 };

  const result = resolveAttack(attack);

  expect(result).toBe('miss');
});
```

### Timely

Not required. Write the tests in whatever order is most efficient, before or after the code, as long as both are in the same pull request.

## Structure: Arrange, Act, Assert

Every test follows AAA, equivalent to GIVEN/WHEN/THEN: prepare the data, run one action, check the result. Separate the three phases with one blank line and do not add comments naming them. This is the only place where blank lines inside functions are allowed.

Test names describe the requirement, not the implementation: `'does not stack two enhancement bonuses'` rather than `'calls sumBonuses'`.

## One concept per test

Each test checks one requirement. Several assertions are fine when they describe the same behavior.

**Bad**

```ts
it('works with doors', () => {
  expect(openDoor(createDoor({ isLocked: false })).isOpen).toBe(true);
  expect(() => openDoor(createDoor({ isLocked: true }))).toThrow(LockedDoorError);
});
```

**Good**

```ts
it('opens an unlocked door', () => {
  const door = createDoor({ isLocked: false });

  const result = openDoor(door);

  expect(result.isOpen).toBe(true);
});

it('refuses to open a locked door', () => {
  const door = createDoor({ isLocked: true });

  const open = () => openDoor(door);

  expect(open).toThrow(LockedDoorError);
});
```

Use `it.each` when the same requirement has several examples:

```ts
it.each([
  { score: 7, modifier: -2 },
  { score: 10, modifier: 0 },
  { score: 18, modifier: 4 },
])('gives $modifier for an ability score of $score', ({ score, modifier }) => {
  expect(getAbilityModifier(score)).toBe(modifier);
});
```

## Test pyramid

| Level | Amount | Scope | Location |
| --- | --- | --- | --- |
| Unit | Most tests | One function, component or hook, with stubs | `tests/unit` in each package |
| Integration | Fewer | Several real layers together, such as route, service and a temporary data folder | `tests/integration` in each package |
| E2E | Few | Critical user journeys in a real browser | `e2e/`, outside `backend` and `frontend` |

If a behavior can be proven by a unit test, do not write an E2E test for it.

### Backend

- Unit test services with stubs in place of `data`.
- Integration test routes and WebSocket handlers, including unauthorized access and invalid input.
- Every automated PF1e rule has a test with an example from the rulebook and its expected result.

### Frontend

- Test components through what the user perceives: find elements by role and accessible name, not by CSS class.
- Stub the `services` folder in component and hook tests.
- Keep vision, distance and layer-order calculations in pure functions, so that they can be tested without a canvas.

### E2E

Use one browser context per participant. Each test starts with its own world.

```ts
test('shows the player a token moved by the GM', async ({ browser }) => {
  const gm = await joinAs(browser, 'gm');
  const player = await joinAs(browser, 'player');

  await gm.getByRole('button', { name: 'Mover Valeros para a direita' }).click();

  await expect(player.getByRole('status')).toHaveText('Valeros moveu 1 quadrado');
});
```

Code that needs a real graphics card, such as the page in `benchmark/`, is covered by an E2E test that checks colors on the screen, and is listed in `coverage.exclude` with that test.

Never use fixed waits. Rely on Playwright assertions, which retry until the condition is met.

## Limits in test files

- Test files follow the 100-line limit. Split them by requirement.
- The 30-line limit applies to each test, not to the `describe` block that groups them.
- Literals are allowed in tests when they are the data of the scenario.
- Shared builders such as `createCharacter` go in `tests/support`.

## Coverage configuration

```ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    coverage: {
      include: ['src/**/*.{ts,tsx}'],
      thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 },
    },
  },
});
```
