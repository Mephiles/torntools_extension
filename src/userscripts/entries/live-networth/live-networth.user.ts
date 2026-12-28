import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import LiveNetworthFeature from "@features/live-networth/live-networth.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context.ts";
import { apiSelections } from "@userscripts/runtime/script-api-selections.ts";
import { requiresAPIKey } from "@userscripts/runtime/script-fetch.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_we", settingsManifest);
	registerNetworkUserscriptContext();

	await requiresAPIKey();

	await apiSelections("user", ["personalstats", "networth"], { params: { cat: "all" } });

	FEATURE_MANAGER.registerFeature(new LiveNetworthFeature());
})();
