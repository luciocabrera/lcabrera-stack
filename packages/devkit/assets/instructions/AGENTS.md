# Agent instructions

`devkit sync` places this file and updates it with each version of `@lcabrera/devkit`, so do not edit it. This project's own instructions go in `PROJECT.md`: what the application is, how to run it, and how its maintainers want work done. Read that file next if it exists. Where the two disagree, that file wins.

## Rules by file type

Each rule in `.claude/rules/` covers the files its `paths:` frontmatter names. Claude Code loads one when it opens a matching file. Every other agent reads the rule before it edits a file the row covers.

| Rule                                | Covers                                       | Holds                                                                |
| ----------------------------------- | -------------------------------------------- | -------------------------------------------------------------------- |
| `.claude/rules/typescript.md`       | `.ts`, `.tsx`, `.mts`, `.cts`                | types, naming, file names, pure functions, array operations, imports |
| `.claude/rules/react-components.md` | `.tsx`, `.jsx`, `.stylex.ts`                 | component folders, props, composition, React 19, StyleX              |
| `.claude/rules/testing.md`          | `*.test.*`, `*.spec.*`                       | where tests sit, what they import, what an assertion may not do      |
| `.claude/rules/routes-data.md`      | routes, services, `*.api.ts`, server entries | loaders and actions, server-only modules, shared state, validation   |

## Skills

A skill is a folder holding a `SKILL.md`, under `.github/skills/` unless `paths.skills` in `devkit.config.json` names another place. An agent without a skill mechanism opens the file and follows it.

- The `store-pattern` skill, before adding or changing state that several components share, or a context.
- The `lcabrera-packages` skill, before writing a table, form, loader, SQL helper or login flow, and before adding or upgrading an `@lcabrera` package.
- The `react-19` skill, for hooks, context and form actions.
- The `react-router-framework-mode` skill, for routes, loaders, actions and navigation.
- The `codebase-explorer` skill, before a change in an area you do not know.
- The `worktree-housekeeping` skill, to clear merged worktrees and branches.

## In every change

- `type`, never `interface`. Every property `readonly`. Never `any`.
- Functions are pure by default and change nothing they did not create.
- StyleX is the only styling. `use()`, never `useContext()`.
- No `useEffect` for fetching data; loaders and actions do it.
- State that several components share lives in a store. No Redux, Zustand, or Context with `useState`.
- Fix the cause of a lint or type finding. Do not suppress it.
- Never commit a secret or an environment file.
- Run the project's checks and tests before you call the work done, and report what failed or was not run.

## Text a person will read

This covers commit messages, pull requests, issues and documentation.

- Say what changed and why, in plain words. Name the file, the command or the number instead of describing it.
- Claim only what you checked, and give the steps someone else can repeat.
- Leave out a closing summary that repeats the text above it, decorative emoji, and any "generated with" footer.
