# AGENTS.md

Instructions for every coding agent and contributor working in this repository.

VTT is a self-hosted virtual tabletop for Pathfinder 1e. The game master runs a Node.js server and players join from the browser. See [README.md](README.md) for the product scope.

## Constitution

The [constitution](.specify/memory/constitution.md) holds the project principles and prevails over every other rule here. Read it before writing a spec, a plan or code.

## Rules

These rules are mandatory. Read all of them before writing or changing code.

| Rule | Covers |
| --- | --- |
| [Code standards](.agents/rules/code-standards.md) | Size limits, guard clauses, parameters, constants, secrets |
| [Tests](.agents/rules/tests.md) | Coverage, FIRST, AAA, test pyramid, Vitest and Playwright |
| [Folder structure](.agents/rules/folder-structure.md) | Where each file goes and which layer may import which |
| [Code review](.agents/rules/code-review.md) | Who reviews each pull request, the fix cycle and when to stop |

## Skills

Read the skill before starting the matching work. More than one may apply: a React component needs both `react` and `typescript`.

| Skill | Use it when |
| --- | --- |
| [typescript](.agents/skills/typescript/SKILL.md) | Writing or changing any `.ts`, `.tsx` or `.js` file |
| [react](.agents/skills/react/SKILL.md) | Writing or changing components, views or hooks |
| [nodejs](.agents/skills/nodejs/SKILL.md) | Writing or changing backend code, scripts, environment variables or dependencies |
| [impeccable](.claude/skills/impeccable/SKILL.md) | Designing, reviewing or polishing screens and components. Third-party: do not edit its files. Where it disagrees with the constitution, the specs or the rules above, they prevail |

## Workflow

1. Work from an approved spec in `specs/`. If the behavior changes, update the spec first.
2. Use one branch and one pull request per Jira issue, with the key in the branch name: `VTT-12-move-token`.
3. Write the tests together with the code.
4. Before calling a task done, run `npm run lint`, `npm run typecheck` and `npm test`, and fix every failure.
5. Open the pull request and follow [code review](.agents/rules/code-review.md): a different agent reviews it, and another one fixes the findings immediately. After the approval, the session that coordinates the work merges, unless the decision belongs to the owner.

Never disable a lint rule, skip a test or lower the coverage threshold to make a check pass.

## Language

Code, identifiers, commit messages and the files in `.agents/` are in English. Text shown to users is in Brazilian Portuguese.
