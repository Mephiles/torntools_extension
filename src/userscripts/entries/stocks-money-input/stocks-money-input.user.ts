import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import StocksMoneyInputFeature from "@features/stocks-money-input/stocks-money-input.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_smi", settingsManifest);
	registerNetworkUserscriptContext();

	FEATURE_MANAGER.registerFeature(new StocksMoneyInputFeature());
})();
