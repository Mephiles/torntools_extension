import { setupItemMarketPage } from "@common/pages/itemmarket-page.ts";
import { setupTravelAbroadPage } from "@common/pages/travel-abroad-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import { getPage, isAbroad } from "@common/utilities/torn.ts";
import BazaarFillMaxFeature from "@features/fill-max/bazaar-fill-max.ts";
import ItemMarketFillMaxFeature from "@features/fill-max/item-market-fill-max.ts";
import ShopsFillMaxFeature from "@features/fill-max/shops-fill-max.ts";
import TravelFillMaxFeature from "@features/fill-max/travel-fill-max.ts";
import { registerFetchInjector } from "@userscripts/runtime/context/injectors/fetch.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_fm", settingsManifest);
	registerFetchInjector();

	const page = getPage();
	switch (page) {
		case "itemmarket": {
			await setupItemMarketPage();

			FEATURE_MANAGER.registerFeature(new ItemMarketFillMaxFeature());
			break;
		}
		case "bazaar": {
			FEATURE_MANAGER.registerFeature(new BazaarFillMaxFeature());
			break;
		}
		case "bigalgunshop":
		case "shops":
			FEATURE_MANAGER.registerFeature(new ShopsFillMaxFeature());
			break;
		case "travel":
			if (isAbroad()) {
				await setupTravelAbroadPage();

				FEATURE_MANAGER.registerFeature(new TravelFillMaxFeature());
			}
			break;
	}
})();
