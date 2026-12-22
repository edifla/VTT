---
name: react
description: React conventions for this repository. Use when writing, changing or reviewing components, views or hooks, or any .tsx file in frontend/.
---

# React

Read the [typescript skill](../typescript/SKILL.md) too. The [code standards](../../rules/code-standards.md) also apply.

## Components

- Use functional components only, declared with `function`.
- Keep each component at **30 lines or fewer**. Extract smaller components or move logic to a hook.
- Make components reusable: receive data and callbacks by props, without knowing which screen uses them.
- Declare props types in `types/`, one per file.

**Good**

```tsx
export function HitPointsBar({ current, maximum }: HitPointsBarProps) {
  const percentage = Math.max(0, (current / maximum) * FULL_PERCENTAGE);
  return (
    <div
      role="meter"
      aria-label="Pontos de vida"
      aria-valuemin={0}
      aria-valuemax={maximum}
      aria-valuenow={Math.max(0, current)}
      className="h-2 w-full rounded bg-stone-700"
    >
      <div className="h-full rounded bg-red-600" style={{ width: `${percentage}%` }} />
    </div>
  );
}
```

## Do not spread props

Spreading hides what the component receives and lets unexpected attributes reach the DOM.

**Bad**

```tsx
<EquipmentSlot {...props} />
```

**Good**

```tsx
<EquipmentSlot slot="mainHand" item={equippedItem} onEquip={handleEquip} />
```

## Avoid unnecessary useEffect

Use `useEffect` only to synchronize with something outside React: network, WebSocket, PixiJS canvas or browser APIs. Do not use it to derive values or to react to a user action.

**Bad**

```tsx
const [totalWeight, setTotalWeight] = useState(0);
useEffect(() => {
  setTotalWeight(sumWeight(items));
}, [items]);
```

**Good**

```tsx
const totalWeight = sumWeight(items);
```

- Reaction to a click or a drop goes in the event handler.
- To reset state when an id changes, pass the id as `key`.
- Every effect that subscribes, connects or allocates returns a cleanup function.

## useMemo for heavy calculations

Use `useMemo` to avoid repeating expensive calculations between renders, such as filtering the whole compendium or building portrait layers. Do not wrap cheap operations.

```tsx
const matchingSpells = useMemo(() => filterSpells(spells, query), [spells, query]);
```

## Separate backend access from components

Components never call `fetch` or a socket. The path is component, hook, service.

**Service**

```ts
export async function fetchCharacter(id: string, signal: AbortSignal): Promise<Character> {
  const response = await fetch(`/api/characters/${encodeURIComponent(id)}`, { signal });
  if (!response.ok) throw new RequestError(response.status);
  const body: unknown = await response.json();
  return parseCharacter(body);
}
```

**Hook**

```ts
export function useCharacter(id: string): CharacterState {
  const [state, setState] = useState<CharacterState>({ status: 'loading' });
  useEffect(() => {
    const controller = new AbortController();
    fetchCharacter(id, controller.signal)
      .then((character) => setState({ status: 'ready', character }))
      .catch(() => {
        if (!controller.signal.aborted) setState({ status: 'error' });
      });
    return () => controller.abort();
  }, [id]);
  return state;
}
```

**View**

```tsx
export function CharacterView({ characterId }: CharacterViewProps) {
  const state = useCharacter(characterId);
  if (state.status === 'loading') return <LoadingMessage />;
  if (state.status === 'error') return <ErrorMessage text="Não foi possível abrir a ficha." />;
  return <CharacterSheet character={state.character} />;
}
```

Render it with `key={characterId}` so that opening another character starts from the loading state.

## Hooks

- Prefix every hook with `use` and keep it in `hooks/`.
- Put logic that is not markup in a hook: state, subscriptions and handlers with rules.
- If the logic uses no React feature, write a plain function instead.
- Call hooks at the top level of the component, never inside conditions or loops.

## Accessibility

Always provide accessibility properties.

- Start with the semantic element: `button`, `nav`, `dialog`, `label`. It brings keyboard and focus support.
- Give every interactive element an accessible name, by visible text or `aria-label`. Icon-only buttons always need `aria-label`.
- Expose state with `aria-expanded`, `aria-pressed`, `aria-selected`, `aria-invalid` and `aria-describedby`.
- Announce changes such as dice results with `aria-live="polite"`.
- Hide decorative images with `aria-hidden="true"` or an empty `alt`.
- Every drag-and-drop action also has a keyboard alternative.
- An `aria-*` attribute must match what the screen shows. A wrong one is worse than none.

```tsx
<button
  type="button"
  aria-label="Alternar névoa de guerra"
  aria-pressed={isFogEnabled}
  onClick={onToggleFog}
  className="rounded p-2 hover:bg-stone-700 focus-visible:outline-2"
>
  <FogIcon aria-hidden="true" />
</button>
```

## Styling with Tailwind

- Style components with Tailwind classes. Do not create CSS files per component.
- Use `style` only for values calculated at runtime, such as a bar width.
- Keep colors, fonts and spacing in the Tailwind theme.
- Write class names in full. Tailwind does not find names built by concatenation.

**Bad**

```tsx
<span className={`text-${color}-600`}>{label}</span>
```

**Good**

```tsx
const TONE_CLASSES: Record<Tone, string> = {
  danger: 'text-red-600',
  success: 'text-green-600',
};

export function StatusLabel({ tone, label }: StatusLabelProps) {
  return <span className={TONE_CLASSES[tone]}>{label}</span>;
}
```

## Lists

Use a stable id as `key`, never the array index when the list can change order.

## Checklist

- [ ] Component has 30 lines or fewer
- [ ] No props spreading
- [ ] No effect that could be a calculation or an event handler
- [ ] No backend access outside `services/`
- [ ] Works by keyboard and has accessible names
- [ ] Tests cover the behavior, following [tests.md](../../rules/tests.md)
