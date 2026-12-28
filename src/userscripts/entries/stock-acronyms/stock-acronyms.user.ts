import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import StockAcronymsFeature from "@features/stock-acronyms/stock-acronyms.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context.ts";
import { apiSelections } from "@userscripts/runtime/script-api-selections.ts";
import { requiresAPIKey } from "@userscripts/runtime/script-fetch.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_sa", settingsManifest);
	registerNetworkUserscriptContext();

	const feature = new StockAcronymsFeature();
	if (!feature.precondition()) return;

	await requiresAPIKey();
	await apiSelections("torn", ["stocks"]);

	FEATURE_MANAGER.registerFeature(feature);
})();
