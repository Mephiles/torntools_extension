import { setupAttackLoaderPage } from "@common/pages/attack-loader-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context";
import { setFactiondata } from "@common/utilities/storage/database";
import type { DatabaseFactiondata } from "@common/utilities/storage/database";
import PreventJoinAttacksFeature from "@features/prevent-join-attacks/prevent-join-attacks";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context";
import { registerInjectorUserscriptContext } from "@userscripts/runtime/context/script-injector-context";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context";
import { apiSelections } from "@userscripts/runtime/script-api-selections";
import { requiresAPIKey } from "@userscripts/runtime/script-fetch";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_pja", settingsManifest);
	registerNetworkUserscriptContext();
	registerInjectorUserscriptContext();

	// Fail closed: war data persisted by an earlier session must not suppress the warning.
	setFactiondata({ access: "none", date: 0 });

	await requiresAPIKey();
	await fetchFactionWars();

	setupAttackLoaderPage();

	FEATURE_MANAGER.registerFeature(new PreventJoinAttacksFeature());
})();

async function fetchFactionWars() {
	try {
		const data = await apiSelections("faction", ["basic", "wars"], { silent: true });

		// Only "wars" is needed here; the extension fills in the other factiondata selections.
		setFactiondata({ access: "basic", date: Date.now(), ...data } as DatabaseFactiondata);
	} catch {
		// Without faction data the feature falls back to showing the warning.
	}
}
