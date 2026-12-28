import { setupTravelAbroadPage } from "@common/pages/travel-abroad-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import { isAbroad } from "@common/utilities/torn.ts";
import TravelItemProfitsFeature from "@features/travel-item-profits/travel-item-profits.ts";
import { registerFetchInjector } from "@userscripts/runtime/context/injectors/fetch.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context.ts";
import { ScriptItemResolver } from "@userscripts/runtime/script-item-resolver.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	if (!isAbroad()) return;

	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_tip", settingsManifest);
	registerFetchInjector();
	registerNetworkUserscriptContext();
	await ScriptItemResolver.loadItems();

	await setupTravelAbroadPage();

	FEATURE_MANAGER.registerFeature(new TravelItemProfitsFeature());
})();
