import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import BankInvestmentDueTimeFeature from "@features/bank-investment-due-time/bank-investment-due-time.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context.ts";
import { apiSelections } from "@userscripts/runtime/script-api-selections.ts";
import { requiresAPIKey } from "@userscripts/runtime/script-fetch.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_bidt", settingsManifest);
	registerNetworkUserscriptContext();

	const feature = new BankInvestmentDueTimeFeature();
	if (!feature.precondition()) return;

	await requiresAPIKey();
	await apiSelections("user", ["money"]);

	FEATURE_MANAGER.registerFeature(feature);
})();
