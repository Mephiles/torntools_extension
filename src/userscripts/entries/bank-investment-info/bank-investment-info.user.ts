import { FEATURE_MANAGER } from "@common/utilities/context";
import BankInvestmentInfoFeature from "@features/bank-investment-info/bank-investment-info";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context";
import { requiresAPIKey } from "@userscripts/runtime/script-fetch";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_bii", settingsManifest);
	registerNetworkUserscriptContext();

	await requiresAPIKey();

	FEATURE_MANAGER.registerFeature(new BankInvestmentInfoFeature());
})();
