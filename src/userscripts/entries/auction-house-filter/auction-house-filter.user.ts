import { setupAuctionHousePage } from "@common/pages/auction-house-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import AuctionHouseFilterFeature from "@features/auction-house-filter/auction-house-filter.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context.ts";
import { ScriptItemResolver } from "@userscripts/runtime/script-item-resolver.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_ahf", settingsManifest);
	registerNetworkUserscriptContext();
	await ScriptItemResolver.loadItems();

	await setupAuctionHousePage();

	FEATURE_MANAGER.registerFeature(new AuctionHouseFilterFeature());
})();
