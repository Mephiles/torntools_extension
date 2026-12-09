import { setupAuctionHousePage } from "@common/pages/auction-house-page";
import { FEATURE_MANAGER } from "@common/utilities/context";
import AuctionHouseFilterFeature from "@features/auction-house-filter/auction-house-filter";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context";
import { registerInjectorUserscriptContext } from "@userscripts/runtime/context/script-injector-context";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context";
import { ScriptItemResolver } from "@userscripts/runtime/script-item-resolver";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_ahf", settingsManifest);
	registerNetworkUserscriptContext();
	registerInjectorUserscriptContext();
	await ScriptItemResolver.loadItems();

	await setupAuctionHousePage();

	FEATURE_MANAGER.registerFeature(new AuctionHouseFilterFeature());
})();
