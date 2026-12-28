import { setupTradePage } from "@common/pages/trade-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import TradeValuesFeature from "@features/trade-values/trade-values.ts";
import { registerXHRInjector } from "@userscripts/runtime/context/injectors/xhr.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context.ts";
import { ScriptItemResolver } from "@userscripts/runtime/script-item-resolver.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_tv", settingsManifest);
	registerNetworkUserscriptContext();
	registerXHRInjector();
	await ScriptItemResolver.loadItems();

	setupTradePage();

	FEATURE_MANAGER.registerFeature(new TradeValuesFeature());
})();
