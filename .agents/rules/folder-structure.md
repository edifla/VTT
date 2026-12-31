# Folder structure

```text
.
├── .agents/
│   ├── rules/              mandatory rules
│   └── skills/             guides loaded by type of work
├── .claude/
│   ├── agents/             reviewer and fixer agents, and those of the impeccable skill
│   └── skills/             third-party skills, copied without changes
├── .specify/
│   └── memory/             project constitution
├── backend/
│   ├── src/
│   │   ├── routes/         HTTP protocol
│   │   ├── sockets/        WebSocket protocol
│   │   ├── services/       business rules and application behavior
│   │   ├── data/           data, queries and external APIs
│   │   ├── types/          one file per type
│   │   ├── config/         environment variables, logger, startup failure and shutdown
│   │   ├── app.ts          assembles the HTTP server
│   │   └── server.ts       entry point
│   └── tests/
│       ├── unit/
│       ├── integration/
│       └── support/
├── frontend/
│   ├── src/
│   │   ├── components/     reusable components
│   │   ├── view/           screens
│   │   ├── canvas/         PixiJS map, light and vision
│   │   ├── services/       access to the backend
│   │   ├── hooks/          React hooks
│   │   ├── assets/         images, icons and fonts
│   │   └── types/          one file per type
│   └── tests/
│       ├── unit/
│       ├── integration/
│       └── support/
├── packages/
│   ├── shared/             types and contracts used by backend and frontend
│   ├── geometry/           pure functions for grid, walls, light and vision
│   ├── eslint-config/      lint rules for the whole repository
│   └── system-pf1e/        Pathfinder 1e rules and compendium
├── benchmark/              lighting performance measurement (SC-004 and SC-007)
├── e2e/                    Playwright tests
└── specs/                  one folder per feature
```

Create a folder only when its first file exists.

## Backend

| Folder | Does | Does not |
| --- | --- | --- |
| `routes` | Reads the request, validates input, calls a service, builds the response | Contain business rules or access data |
| `sockets` | The same as `routes`, for WebSocket messages | Contain business rules or access data |
| `services` | Applies rules and permissions, coordinates `data` | Know about HTTP, status codes or sockets |
| `data` | Validates, reads and writes JSON worlds, with the schemas of the files in `data/schemas`, runs queries, calls external APIs such as the rules MCP server | Make business decisions |
| `types` | Declares types | Contain logic |
| `config` | Reads the environment, exposes the logger, reports startup failures, shuts the server down | Contain business rules |

Dependencies point in one direction:

```text
routes, sockets  →  services  →  data
```

`types` and `config` can be imported by any layer. A layer never imports one that comes before it.

## Frontend

| Folder | Does | Does not |
| --- | --- | --- |
| `view` | Assembles a screen from components and hooks | Call the backend directly |
| `components` | Renders reusable interface parts | Call the backend directly |
| `canvas` | Draws the map with PixiJS | Decide game rules |
| `hooks` | Holds state and logic used by views and components | Render markup |
| `services` | Calls the backend by HTTP or WebSocket | Hold React state |
| `assets` | Stores static files, with the license of each art file | Contain code |

```text
view  →  components, canvas, hooks  →  services
```

## Shared packages

- The core never contains PF1e rules. They belong in `packages/system-pf1e`.
- A type used by both backend and frontend goes in `packages/shared/src/types`. Do not duplicate it.
- Movement, light and vision calculations go in `packages/geometry`, so that the server and the browser reach the same result.
- `packages` never imports from `backend` or `frontend`.
- Each package follows the same `src` and `tests` layout. Its `package.json` exports the source under the `@vtt/source` condition, used by type checking, tests, Vite and the backend `dev` script, and the build under the default one, used by Node.js.

## Types

One file per type, named after the type. This includes component props.

In `packages/shared`, that file exports the Zod schema and the type inferred from it. All schemas are strict: unknown fields are rejected, on the way in and on the way out.

```text
types/
├── Character.ts
├── CharacterSheetProps.ts
└── EquipRequest.ts
```

## Naming

| Item | Convention | Example |
| --- | --- | --- |
| Component or view | PascalCase | `CharacterSheet.tsx` |
| Type | PascalCase | `Character.ts` |
| Hook | camelCase with `use` | `useCharacter.ts` |
| Route, service or data file | camelCase with suffix | `characterRoutes.ts`, `characterService.ts`, `characterData.ts` |
| Test | Name of the tested file plus `.test` | `characterService.test.ts` |
| E2E test | kebab-case plus `.spec` | `move-token.spec.ts` |

## Example: equipping an item

```text
frontend/src/view/CharacterView.tsx              shows the screen
frontend/src/components/EquipmentSlot.tsx        receives the dropped item
frontend/src/hooks/useEquipment.ts               controls state and errors
frontend/src/services/equipmentService.ts        calls the backend
backend/src/routes/equipmentRoutes.ts            validates the request
backend/src/services/equipmentService.ts         checks permission and applies the change
packages/system-pf1e/src/equipment.ts            recalculates the PF1e bonuses
backend/src/data/characterData.ts                saves the character
```
