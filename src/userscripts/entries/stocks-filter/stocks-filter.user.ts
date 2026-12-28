import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import StocksFilterFeature from "@features/stocks-filter/stocks-filter.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context.ts";
import { apiSelections } from "@userscripts/runtime/script-api-selections.ts";
import { requiresAPIKey } from "@userscripts/runtime/script-fetch.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_sf2", settingsManifest);
	registerNetworkUserscriptContext();

	await requiresAPIKey();

	await Promise.all([apiSelections("user", ["stocks"]), apiSelections("torn", ["stocks"])]);

	FEATURE_MANAGER.registerFeature(new StocksFilterFeature());
})();
