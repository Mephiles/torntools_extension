# TornTools — agent instructions

A browser extension (WXT + TypeScript + Svelte 5) and a set of userscripts that add features to the Torn web game. `CONTRIBUTING.md` is the human contract and
applies in full; this file is the operating manual for working in this repo.

**Local overlay**: if `AGENTS.local.md` exists in the repo root, read it and follow it too. It holds local-only notes (personal workflow, in-flight
experiments); where the two disagree on repo rules, this file wins.

## Before writing code

1. Read `CONTRIBUTING.md`.
2. If you don't already know the pattern of a feature folder you're touching, read a nearby one end to end first.
3. Changes adding any new dependency: wait for approval.
4. Two files do not share a helper yet? Copy the surrounding pattern before inventing an abstraction.

## Never access torn.com

Do not `curl`, `fetch`, open a headless browser against, or otherwise scrape `www.torn.com` or any of its pages. This is against Torn's ToS and gets the project
banned. Use the API through the existing client only. Reading already-downloaded fixtures, existing code and local source files is fine.

## Definition of done

- Inner loop while editing: `bun run check:fix` and `bun test`.
- Hard gate before you claim done or commit — this is exactly what CI blocks on: `oxlint --max-warnings 0`, `bun run format` (oxfmt, Markdown included — this
  file too), `bun run types`, `bun run types:svelte`, `bun run build`, `bun test`.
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
- **Other trees** — `src/userscripts/` (a released subset of features; bump the affected userscript versions), `tools/` (`bun run port-userscript`,
  `bun run static-items`), `docs/` (Astro/Starlight site, `bun run docs:dev`).

## Porting a feature to a userscript

A userscript is a released slice of the extension: the same `Feature` class, on one page, with no background script, offload service or extension storage.
Scaffold it with `bun run port-userscript <feature-dir>` — it writes `metadata.ts`, `settings-manifest.ts` and `<feature>.user.ts` into
`src/userscripts/entries/`, prints what it inferred, and leaves `// TODO(port):` where it could not. Treat that output as a draft and settle each decision below
by reading the feature.

- **Contexts** — `src/userscripts/runtime/context/`. Always `registerCoreUserscriptContext()` then
  `await registerDatabaseUserscriptContext(prefix, settingsManifest)`; after that register only what the feature reaches for: network when it uses
  `DATA_FETCHER`, `fetchData`, `OFFLOAD_SERVICE` or the item resolver, injector when it reads or hooks page requests (`SCRIPT_INJECTOR`, `addFetchListener`,
  `addXHRListener`). Also `await ScriptItemResolver.loadItems()` when it needs item data, and `requiresAPIKey()` (or `optionalAPIKey()`) when it calls Torn's
  API. Missing one fails at runtime on a global read, not at build time; an unused one drags storage and network permissions into a script that never needed
  them.
- **Page setup** — `matches` follows where the feature is registered in `script-manager.ts` (`PAGE_MATCHES` in `tools/port-userscript/tables.ts`); `runAt` is
  `document-start` only when the feature is `ExecutionTiming.IMMEDIATELY`, else `document-end`. Preparation the extension does elsewhere has to be done by the
  entry: `createOverlay()` (`@common/pages/global-page`), the `src/common/pages/*` helpers, and `handleDeviceSizeClasses()` (automatic). Guard by page state in
  the entry when the feature only makes sense in one state (e.g. travel table only when not abroad).
- **Settings** — the script keeps its own prefixed copy of the database (`tt_xx_` keys, migrations never run), so nothing the user configured in the extension
  is present. Values the feature assumes belong in `overrides` (forced); values it should ship enabled but editable go through `applySettingsDefaults`; anything
  the user should toggle is a `settings` entry with a label, reusing `common-settings-entries.ts` for external connections. Without the manifest being
  registered the script is invisible to the options UI.
- **Data** — `localdata`, `filters` and the cache come from the script's own storage, but fetched fields like (`userdata` and `torndata`) are empty. Torn API v2
  selections go through `apiSelections()` (`@userscripts/runtime/script-api-selections`) rather than `fetchData()` + `ttCache`: it uses the stored
  `api.torn.key` (call `requiresAPIKey()` / `optionalAPIKey()` first), caches each selection individually in the shared `api-v2` cache section, returns stale
  values when a refresh fails, and merges results into `userdata` / `torndata` / `stockdata` as declared in `API_SELECTION_CONFIG`. Add an entry there (TTL,
  store target, and any query `params` the selection consumes) for every new selection; unlisted selections need an explicit `ttl`. Don't add manual `ttCache`
  or `setUserdata` / `setTorndata` handling for selections the helper already stores — only extra persisted fields (e.g. a timestamp or custom shape) stay with
  the entry. The feature still fetches its own widget data afterwards; Profile Box and Live Networth show the`apiSelections()` pattern (conditional selections
  and query params).
- **External calls** — every host the script calls must be in `connect` in `metadata.ts` (the tool derives it from `api-fetcher` platforms and
  `settings.external.*`; an unknown platform is a TODO to resolve by hand). Userscripts have no offload service: `DATA_FETCHER` goes through
  `GM.xmlHttpRequest`, so CORS and cookies behave differently than in the extension, and `torn_direct` is the only path that fetches from the page. External
  services stay opt-in — ship them defaulted off, never forced on by an override, and keep them off where the provider blocks unknown clients.
- Bump `version` in `metadata.ts` and check the result with `bun run build:userscripts` — that build is what ships.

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
- [ ] Bump every affected userscript version.
- [ ] Keep the change to the one thing it claims to do.

Commits: one atomic change each, with a conventional-commit prefix (`feat:`, `fix:`, …). Body detail is welcome; the changelog carries the user-facing notes.
