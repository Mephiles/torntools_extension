---
name: port-userscript
description:
    Convert an existing browser-extension feature under `src/common/features/<name>` into a userscript entry under `src/userscripts/entries/<name>`. Use when
    asked to port, convert, or scaffold a feature as a userscript, or when creating or updating a userscript entry.
---

# Port a feature to a userscript

A userscript is a released slice of the extension: the same `Feature` class, on one page, with no background script, offload service or extension storage. This
skill produces the same scaffold as the repo's deterministic porting analysis, but does the analysis and writing itself. Do not read or run
`tools/port-userscript/`.

## Workflow

1. Read `CONTRIBUTING.md`, the feature folder at `src/common/features/<feature>/` end to end, and one nearby entry under `src/userscripts/entries/<feature>/`.
2. If `src/userscripts/entries/<feature>/` already exists, stop and ask the user before overwriting or editing it.
3. Analyse the feature with `references/inference-rules.md`. Read the live repo sources it names: `default-database.ts`, `preference-search-data.ts`,
   `api-fetcher.ts`, `script-manager.ts`, `common-settings-entries.ts`, and existing `.user.ts` entries. Use `references/tables.md` for the page-match map,
   external platform aliases, injector mappings and guard-method list.
4. Render `metadata.ts`, `settings-manifest.ts` and `<feature>.user.ts` with `references/templates.md` and write them into `src/userscripts/entries/<feature>/`.
   Keep every `// TODO(port):` the analysis produces.
5. Report what was inferred (name, storage prefix, matches, `runAt`, `connect`, contexts, settings/overrides counts), any warnings and the remaining TODOs. Then
   settle each decision below by reading the feature.

## Settling the scaffold

- **Contexts** — `src/userscripts/runtime/context/`. Always `registerCoreUserscriptContext()` then
  `await registerDatabaseUserscriptContext(prefix, settingsManifest)`; after that register only what the feature reaches for: network when it uses
  `DATA_FETCHER`, `fetchData`, `OFFLOAD_SERVICE` or the item resolver, and only the split injectors it actually uses: `registerFetchInjector()` (fetch hooking —
  `injectFetch` / `addFetchListener`), `registerXHRInjector()` (XHR hooking — `injectXHR` / `addXHRListener`), `registerCityItemsMapInjector()`
  (`injectCityItemsMap`), `registerEfficientRehabInjector()` (`injectEfficientRehab`) or `registerNoOutsideLinkAlertInjector()` (`injectNoOutsideLinkAlert`) —
  see `references/tables.md`. Also `await ScriptItemResolver.loadItems()` when it needs item data, and `requiresAPIKey()` (or `optionalAPIKey()`) when it calls
  Torn's API. Missing one fails at runtime on a global read, not at build time; an unused one drags storage and network permissions into a script that never
  needed them.
- **Page setup** — `matches` follows where the feature is registered in `script-manager.ts` (`references/tables.md` holds the page-match map); `runAt` is
  `document-start` only when the feature is `ExecutionTiming.IMMEDIATELY`, else `document-end`. Preparation the extension does elsewhere has to be done by the
  entry: `createOverlay()` (`@common/pages/global-page`), the `setup<Page>()` helpers (`@common/pages/<page>-page`), and `handleDeviceSizeClasses()`
  (automatic). When required, the setup helper call goes above the `FEATURE_MANAGER.registerFeature(...)` line with a new line between them. Guard by page state
  in the entry when the feature only makes sense in one state (e.g. travel table only when not abroad).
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
  the entry. The feature still fetches its own widget data afterwards; Profile Box and Live Networth show the `apiSelections()` pattern (conditional selections
  and query params).
- **External calls** — every host the script calls must be in `connect` in `metadata.ts` (the analysis derives it from `api-fetcher` platforms and
  `settings.external.*`; an unknown platform is a TODO to resolve by hand). Userscripts have no offload service: `DATA_FETCHER` goes through
  `GM.xmlHttpRequest`, so CORS and cookies behave differently than in the extension, and `torn_direct` is the only path that fetches from the page. External
  services stay opt-in — ship them defaulted off, never forced on by an override, and keep them off where the provider blocks unknown clients.
- **Changelog** — any production change made to port the feature also ships in the extension, so add an entry to the first unreleased version in
  `src/extension/assets/changelog.json`, using your contributor handle from `src/common/utilities/team.ts`. A pure refactor with no behaviour change goes under
  `technical` with the exact message `Minor refactor for '<FEATURE>' to make the userscript possible.` A fix or other behaviour change goes in the matching
  section (`fixes`, `features`, `changes`, `removed`) as a user-facing entry. Skip only when the port makes no change outside `src/userscripts/`.
- **Version & build** — bump `version` in `metadata.ts` for an existing entry (a new entry starts at `1.0.0`) and check the result with
  `bun run build:userscripts` — that build is what ships.

## Finish

Run the repo gate from `AGENTS.md`: `bun run check:fix`, `bun run types`, `bun run types:svelte`, `bun run build`, `bun test`, and `bun run build:userscripts`.

## References

- `references/inference-rules.md` — how every analysis field is derived, including TODO and warning text.
- `references/templates.md` — exact shape and ordering of the three generated files.
- `references/tables.md` — page matches, external platform aliases, injector registrations, guard methods, and live source paths.
