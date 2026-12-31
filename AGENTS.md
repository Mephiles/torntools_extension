# TornTools — agent instructions

A browser extension (WXT + TypeScript + Svelte 5) and a set of userscripts that add features to the Torn web game. `CONTRIBUTING.md` is the human contract and
applies in full; this file is the operating manual for working in this repo.

**First step — read `AGENTS.local.md`**: before doing anything else in this repo (including planning or writing code), check whether `AGENTS.local.md` exists in
the repo root and read it in full. This is mandatory, not optional. It holds local-only notes (personal workflow, in-flight experiments); where the two disagree
on repo rules, this file wins.

## Before writing code

1. Make sure you have read `AGENTS.local.md` if it exists.
2. Read `CONTRIBUTING.md`.
3. If you don't already know the pattern of a feature folder you're touching, read a nearby one end to end first.
4. Changes adding any new dependency: wait for approval.
5. Two files do not share a helper yet? Copy the surrounding pattern before inventing an abstraction.

## Never access torn.com

Do not `curl`, `fetch`, open a headless browser against, or otherwise scrape `www.torn.com` or any of its pages. This is against Torn's ToS and gets the project
banned. Use the API through the existing client only. Reading already-downloaded fixtures, existing code and local source files is fine.

## Definition of done

- Inner loop while editing: `bun run check:fix` and `bun test`.
- Hard gate before you claim done or commit — this is exactly what CI blocks on: `oxlint --max-warnings 0`, `bun run format` (import extensions + oxfmt,
  Markdown included — this file too), `bun run types`, `bun run types:svelte`, `bun run build`, `bun test`.
- State which of these you actually ran. "Should pass" is not a result.

Lint, formatting and types are enforced by oxlint/CI — don't restate or re-derive them, run them. The rules below are the ones nothing mechanical catches.

## Where things live

- **Feature** — `src/common/features/<name>/`: the feature class extending `Feature` (`src/common/features/feature.ts`), its calculation helpers, its
  `.module.css`, and their co-located tests. Register it in `src/extension/runtime/script-manager.ts`.
    - Implement only the hooks you need. `precondition()` is for requirements beyond the URL (e.g. "runs on travel page, only while flying"); `requirements()`
      is for "this feature can't run at all right now" and returns a message.
    - Check `isEnabled()` only there. Once a feature has been enabled it stays enabled until reload.
- **Settings** — every setting goes into `DEFAULT_STORAGE` in `src/common/utilities/storage/default-database.ts`. Storage migrations live in
  `src/common/utilities/storage/migrations.ts` and only run when `migration.version >= version.initial`; tag a new migration with the **previous released
  version**, three-part `major.minor.build`.
- **DOM** — `findElement` / `findAllElements` (`@common/utils/functions/find-elements`) and `elementBuilder` (`@common/utils/functions/dom`). `querySelector`,
  `querySelectorAll`, `getElementById`, `getElementsByTagName` and `document.createElement` are banned (oxlint enforces it).
- **Styling** — modular CSS (`.module.css`) for anything new, nested selectors, existing color variables from `src/common/utils/global/globalVariables.css`.
  Never style with Torn's own classes; they're volatile. A class containing `_` or `___` may only be matched as an attribute selector, `[class*='NAME_']`.
- **Other trees** — `src/userscripts/` (a released subset of features; bump the affected userscript versions), `tools/` (`bun run static-items`), `docs/`
  (Astro/Starlight site, `bun run docs:dev`).

## Porting a feature to a userscript

Converting a feature under `src/common/features/<name>` into a userscript entry (`src/userscripts/entries/<name>`) follows the `port-userscript` skill at
`.agents/skills/port-userscript/SKILL.md`. Load it before porting; it covers the scaffold inference rules, output templates, and the porting checklist.

## Writing the code

- TypeScript only. camelCase identifiers, UPPERCASE globals. Prefer `bun`.
- No abstraction, option or extension point for a change that isn't happening. Don't anticipate.
- Svelte: split code into components where it makes sense; use runes.
- Visual work has to keep the feel of the rest of the extension; a clashing UI is not acceptable unfinished work.

## Tests

- Put the logic in a pure function/module, then a co-located `x.test.ts` next to it (Bun test). Follow `gym-gain-calculation` or `car-ranking` as the shape.
- Don't test `Feature` classes, DOM or storage — that isn't how this repo tests, and a DOM test mostly tests Torn.
- Bug fix in a calculation: write the failing test first.

## Before handing the change over

You do not open, push-to-open, or merge a pull request — no `gh pr create`, no `gh pr merge`, no branch made for the purpose of opening one. Prepare the change,
run the gate, and report what you did and what still needs a human.

- [ ] `team.ts` (`src/common/utilities/team.ts`): your contributor name and Torn ID, only on a first contribution. The name must match the `contributor` value
      in `changelog.json` exactly.
- [ ] `src/extension/assets/changelog.json`: add the entry to the end of the right section of the first unreleased version. Skip entirely if the change doesn't
      impact the browser extension (docs, tooling, CI, userscript).
- [ ] Bump every affected userscript version. If a new userscript setting requires changing the settings userscript form under
      `src/userscripts/entries/settings/`, also do a minor version bump of the settings userscript (`metadata.ts`).
- [ ] Keep the change to the one thing it claims to do.

Commits: one atomic change each, with a conventional-commit prefix (`feat:`, `fix:`, …). Body detail is welcome; the changelog carries the user-facing notes.
