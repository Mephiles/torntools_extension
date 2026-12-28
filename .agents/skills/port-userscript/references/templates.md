# Output templates

Write three files into `src/userscripts/entries/<feature>/`:

- `metadata.ts`
- `settings-manifest.ts`
- `<feature>.user.ts`

Use tabs for indentation and double quotes. `// TODO(port): ...` lines for each file come first, deduplicated in insertion order. Run `bun run check:fix` after
writing.

## `metadata.ts`

```ts
// TODO(port): <metadata todos, if any>
import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata";

const metadata: UserscriptMetadata = {
	name: "<name>",
	description: "<description>",
	version: "1.0.0",
	matches: ["<match>", ...],
	runAt: "<document-start | document-end>",
	connect: ["<host>", ...], // omit line entirely when connect is empty
};

export default metadata;
```

## `settings-manifest.ts`

Settings entries appear in sorted-path order, followed by shared-entry constants in sorted-constant order. Each setting entry is
`{ path: "<path>", label: "<label>" }`, with `, description: "<description>"` appended when present. A setting entry with a todo gets its own
`// TODO(port): <todo>` line immediately above it.

```ts
// TODO(port): <settings-manifest todos, if any>
import { EXTERNAL_CONNECTION__X, EXTERNAL_CONNECTION__X__API_KEY } from "@userscripts/entries/settings/common-settings-entries.ts"; // only if shared entries
import type { SettingsManifest } from "@userscripts/settings/settings-manifest.ts";

const settingsManifest: SettingsManifest = {
	settings: [
		// TODO(port): <entry todo, if any>
		{ path: "settings.pages.x.option", label: "Option label" }, // description optional
		EXTERNAL_CONNECTION__X,
	],
	overrides: [{ path: "settings.pages.x.enabled", value: true }],
};

export default settingsManifest;
```

Include `settings` only when non-empty, `overrides` only when non-empty, and the shared-entries import only when `sharedEntries` is non-empty. Keep the same
array order as the constructed analysis arrays (do not re-sort at render time).

## `<feature>.user.ts`

Imports in this order:

1. `// TODO(port): <user todos, if any>`
2. Page setup helper imports (e.g. `setup<Page>`, `createOverlay`) from `@common/pages/<page>-page`, one per helper, sorted by path; only when page setup is
   required.
3. `import { FEATURE_MANAGER } from "@common/utilities/context";`
4. One import per feature class, in class order: named export → `import { ClassName } from "@features/<dir>/<file>";`, default export →
   `import ClassName from "@features/<dir>/<file>";`. `<dir>` is the class file's parent directory name, `<file>` its basename without `.ts`.
5. `import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context";`
6. `import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context";`
7. Injector imports in capability order (see `references/tables.md`).
8. `import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context";` only when `network`.
9. `import { requiresAPIKey } from "@userscripts/runtime/script-fetch";` (required) or `import { optionalAPIKey } from "@userscripts/runtime/script-fetch";`
   (optional).
10. `import { ScriptItemResolver } from "@userscripts/runtime/script-item-resolver";` only when `loadItems`.
11. `import settingsManifest from "./settings-manifest.ts";`

Body:

```ts
(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("<storagePrefix>", settingsManifest);
	registerNetworkUserscriptContext(); // only when network
	(register < X) > Injector(); // one line per injector, capability order
	await ScriptItemResolver.loadItems(); // only when loadItems
	await requiresAPIKey(); // or optionalAPIKey(); only when apiKey is set

	await setup<Page>(); // only when page setup is required; await only if the helper is async

	FEATURE_MANAGER.registerFeature(new ClassName()); // one line per class, class order
})();
```

Page setup goes above the feature registration, with a blank line on either side. Keep the blank line before feature registration even when no setup, key, item
or network lines are present.
