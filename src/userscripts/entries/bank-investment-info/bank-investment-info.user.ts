import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import BankInvestmentInfoFeature from "@features/bank-investment-info/bank-investment-info.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context.ts";
import { requiresAPIKey } from "@userscripts/runtime/script-fetch.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_bii", settingsManifest);
	registerNetworkUserscriptContext();

	await requiresAPIKey();

	FEATURE_MANAGER.registerFeature(new BankInvestmentInfoFeature());
})();
