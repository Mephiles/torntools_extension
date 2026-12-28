import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import StockDividendNoConfirmFeature from "@features/no-confirm-stock-dividend/no-confirm-stock-dividend.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_ncsd", settingsManifest);
	registerNetworkUserscriptContext();

	FEATURE_MANAGER.registerFeature(new StockDividendNoConfirmFeature());
})();
