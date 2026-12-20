import { FEATURE_MANAGER } from "@common/utilities/context";
import StocksFilterFeature from "@features/stocks-filter/stocks-filter";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context";
import { apiSelections } from "@userscripts/runtime/script-api-selections";
import { requiresAPIKey } from "@userscripts/runtime/script-fetch";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_sf2", settingsManifest);
	registerNetworkUserscriptContext();

	await requiresAPIKey();

	await Promise.all([apiSelections("user", ["stocks"]), apiSelections("torn", ["stocks"])]);

	FEATURE_MANAGER.registerFeature(new StocksFilterFeature());
})();
