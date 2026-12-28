import { setupAuctionHousePage } from "@common/pages/auction-house-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import AuctionHouseMovePaginationFeature from "@features/auction-house-move-pagination/auction-house-move-pagination.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_ahmp", settingsManifest);

	await setupAuctionHousePage();

	FEATURE_MANAGER.registerFeature(new AuctionHouseMovePaginationFeature());
})();
