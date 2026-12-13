import { FEATURE_MANAGER } from "@common/utilities/context";
import StockDividendNoConfirmFeature from "@features/no-confirm-stock-dividend/no-confirm-stock-dividend";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_ncsd", settingsManifest);
	registerNetworkUserscriptContext();

	FEATURE_MANAGER.registerFeature(new StockDividendNoConfirmFeature());
})();
