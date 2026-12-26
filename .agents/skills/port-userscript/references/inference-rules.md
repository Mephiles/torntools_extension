# Inference rules

Input: `<feature>` directory name. Path: `src/common/features/<feature>/`. If the directory does not exist, stop with
`No feature directory at src/common/features/<feature>.` If it contains no `.ts` files, stop with `No TypeScript files in src/common/features/<feature>.`
Collect `.ts` files recursively, sorted by path (localeCompare).

## Live sources read from the repo

| Data                           | File                                                                                                                                                     |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Preference labels/descriptions | `src/extension/entrypoints/options/components/preferences/preference-search-data.ts` → `PREFERENCE_SEARCH_DATA` array of `{ path, label, description? }` |
| Setting schema/types           | `src/common/utilities/storage/default-database.ts` → `DEFAULT_STORAGE` tree whose leaves are `new DefaultSetting("<type>")`                              |
| Fetch platforms → URL          | `src/common/utilities/connections/api-fetcher.ts` → `FETCH_PLATFORMS` object                                                                             |
| Shared manifest entries        | `src/userscripts/entries/settings/common-settings-entries.ts` → exported objects with a `path` field                                                     |
| Feature page registrations     | `src/extension/runtime/script-manager.ts`                                                                                                                |
| Existing storage prefixes      | `src/userscripts/entries/**/*.user.ts` regex `registerDatabaseUserscriptContext\("([^"]+)"`                                                              |

Unwrap `as const`, `satisfies` and parentheses when reading object/array literals. Only string/no-substitution-template literals count as strings.

## Feature classes

Walk every class declaration in the feature files:

- Inherits from `Feature` or `DisabledUntilNoticeFeature` (heritage expression text matches).
- `className`: class name.
- `name`: first argument to the constructor's direct `super(...)` call if it is a string literal, else `className`.
- `immediate`: any `super(...)` argument is a property access named `IMMEDIATELY`.
- `namedExport`: the class has modifiers exactly equal to `export` (`ModifierFlags.Export` only); otherwise it is treated as a default export.
- `file`: absolute path; feature classes keep the order files were listed and nodes walked.

If none: stop with `No class extending Feature in src/common/features/<feature>.` If more than one, warn:
`Contains <n> feature classes; all of them are registered. Review the entry file.`

Primary class = the one whose file basename equals `<feature>`, else the first. Display **name** = primary class's `name`.

## Settings schema

Build a map of dotted paths → type string from `DEFAULT_STORAGE`: descend property assignments, leaves are `new DefaultSetting("<type>")`. A setting path is a
known path if it is in the schema. `knownSettingPath(chain)` returns the chain if known, otherwise repeatedly drops the last `.segment` until a known path is
found (so `settings.hideIcons.includes` → `settings.hideIcons`); `undefined` if nothing matches.

## Setting paths used by the feature

Collect into a sorted (localeCompare, deduplicated) list:

1. Every property access chain whose root is an identifier (chains rooted at `this` are not captured) and whose text starts with `settings.` or `api.`. Only the
   outermost chain counts (skip a property access that is the expression of another property access). Resolve with `knownSettingPath`; keep if known.
2. Every string literal (or no-substitution template literal) starting with `settings.`; resolve with `knownSettingPath`; keep if known.

## Guard methods and overrides

Guard methods are method declarations named `isEnabled`, `precondition` or `requirements` in any feature file. Walk their bodies:

- For each outermost property access chain that resolves to a known setting path, record the path with the forced value from its immediate parent expression:
    - parent is `!expr` → forced `false`;
    - parent is `expr === true`, `expr == true`, `true === expr`, etc. → the boolean literal's value;
    - otherwise → `true`. Later occurrences overwrite earlier ones; insertion order of first insertion is retained.
- `hasAPIData` requirement: any identifier node with text `hasAPIData` anywhere in a guard body marks the API key as required.

## Classifying paths

Process the sorted paths in order:

| Condition                                                  | Result                                                                                                                                                                                                                                                                                                                  |
| ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| path is in the forced map and schema type is `boolean`     | `overrides`: `{ path, value: forcedValue }`                                                                                                                                                                                                                                                                             |
| path is in the forced map and schema type is not `boolean` | warning `<path> gates the feature but isn't a boolean; it's left user-configurable.`, then continue with the rows below                                                                                                                                                                                                 |
| path starts with `settings.apiUsage.`                      | `overrides`: `{ path, value: true }`                                                                                                                                                                                                                                                                                    |
| path starts with `settings.external.`                      | Get platform (strip prefix, lowercase, alias `playgroundtorntools` → `playground_torntools`). Look up shared entries for `settings.external.<platform>` and `api.<platform>.key` in `common-settings-entries.ts`. If any found, add those constants to `sharedEntries`; otherwise `overrides`: `{ path, value: true }`. |
| path is `api.torn.key`                                     | skip                                                                                                                                                                                                                                                                                                                    |
| path starts with `api.` or `settings.`                     | Look up `PREFERENCE_SEARCH_DATA`. Found: `settings` entry `{ path, label, description? }`. Not found: `settings` entry `{ path, label: "TODO: label for <path>", todo: "No label found in PREFERENCE_SEARCH_DATA for <path>." }` plus a `settings-manifest`-file todo `No label found for <path>.`                      |

Deduplicate shared entries by constant and sort by constant (localeCompare).

## Used identifiers

Scan every feature file and collect identifiers that are either:

- the expression identifier of a property access, excluding `this`, or
- the callee identifier of a call expression.

## Platforms and `connect`

Start with platforms from direct calls to the identifiers `fetchData` / `getApiUrl` whose first argument is a string literal. Then:

- Add the platform of every setting path starting `settings.external.` (same alias rule).
- If used identifiers contain `ITEM_RESOLVER` or `ScriptItemResolver`, set `loadItems = true` and add platform `playground_torntools`.
- If used identifiers contain `hasAPIData` or any setting path starts with `api.torn.`, add `tornv2`.
- If used identifiers contain `DATA_FETCHER`, `OFFLOAD_SERVICE`, `fetchData` or `getApiUrl`, or `loadItems` is true, set `network = true`.

For each platform sorted (localeCompare), add to `connect` (deduplicated, sorted):

- `torn_direct` → skip.
- `tornv2` or `torn` → `api.torn.com`.
- otherwise take hostname (`new URL(url).hostname`) from `FETCH_PLATFORMS[platform]`; if missing/unparseable add metadata todo
  `Unknown external platform "<platform>"; add the connection to @connect manually.`

## Injectors

Walk all call expressions in feature files:

- Identifier `addFetchListener` → capability `fetch`; `addXHRListener` → capability `xhr`.
- Property access on `SCRIPT_INJECTOR` with method name: `injectFetch` → `fetch`, `injectXHR` → `xhr`, `injectCityItemsMap` → `cityItemsMap`,
  `injectEfficientRehab` → `efficientRehab`, `injectNoOutsideLinkAlert` → `noOutsideLinkAlert`.

Emit capabilities in the fixed order `fetch, xhr, cityItemsMap, efficientRehab, noOutsideLinkAlert`.

## API key mode

- `required` if any guard method body contains identifier `hasAPIData`.
- else `optional` if `network` is true or any setting path starts with `api.` or `settings.apiUsage.`.
- else none.

## Page matches and `runAt`

Read feature registrations in `script-manager.ts`:

- A registration is a `new ClassName(...)` node inside a `registerFeature(...)` call (any ancestor).
- Page guards are enclosing `if` statement conditions where the registration is in the `then` branch, innermost first. The innermost condition yielding pages
  wins; conditions that don't yield pages mean "all pages".
- A condition yields pages when it is: parenthesized expression; `page === 'name'`; `['a', 'b'].includes(page)`; or a call to a page helper function declared in
  `script-manager.ts`. Helper pages = string literals found in array literals and `page === '...'` comparisons inside its body.
- Page names are lowercased.
- For each class, find registrations by class name. None: fallback `https://*.torn.com/*` plus metadata todo
  `Couldn't find where <ClassName> is registered; @match falls back to every Torn page.` Registration pages `all`: add `https://*.torn.com/*`. Otherwise map
  each page through `PAGE_MATCHES` (in `references/tables.md`); unknown page: add `https://*.torn.com/*` plus metadata todo
  `Unknown page "<page>"; add it to PAGE_MATCHES in .agents/skills/port-userscript/references/tables.md.`
- Union matches across all classes, deduplicate, sort (localeCompare).

`runAt` = `document-start` if the primary class is `immediate`, else `document-end`.

## Name, description, version

- `version`: `"1.0.0"`.
- `description`: take the first key in the forced-value map (insertion order). Look up its preference entry. Found: trim label, uppercase its first character,
  append `.` if it does not already end with `.`. Not found: add metadata todo `No preference label to derive the description from.` and use
  `"TODO: one-line description."`.
- `name`: primary class `name`.

## Storage prefix

Take the display `name`, split on `/[^a-zA-Z0-9]+/`, drop empties, take the lowercase first character of each word and join. Base is `tt_<initials>`, or
`tt_<name.toLowerCase()>` if there are no initials. If any existing `.user.ts` (excluding this feature's own directory) uses that prefix, append `2`, `3`, …
until unique.

## Todos and warnings

Each todo has a target file: `metadata`, `settings-manifest` or `user`. Render todos for each file as deduplicated `// TODO(port): <message>` comments at the
top of that file, preserving first-seen order. Warnings are reported to the user, not written to files.
