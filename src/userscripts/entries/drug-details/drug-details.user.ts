import { setupFactionsPage } from "@common/pages/factions-page";
import { setupItemPage } from "@common/pages/item-page";
import { setupItemMarketPage } from "@common/pages/itemmarket-page";
import { setupTravelAbroadPage } from "@common/pages/travel-abroad-page";
import { setupTravelHomePage } from "@common/pages/travel-home-page";
import { FEATURE_MANAGER } from "@common/utilities/context";
import { getPage } from "@common/utilities/torn";
import DrugDetailsFeature from "@features/drug-details/drug-details";
import { registerFetchInjector } from "@userscripts/runtime/context/injectors/fetch";
import { registerXHRInjector } from "@userscripts/runtime/context/injectors/xhr";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context";
import { ScriptItemResolver } from "@userscripts/runtime/script-item-resolver";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_dd", settingsManifest);
	registerNetworkUserscriptContext();
	registerFetchInjector();
	registerXHRInjector();
	await ScriptItemResolver.loadItems();

	await setupActivePage();

	FEATURE_MANAGER.registerFeature(new DrugDetailsFeature());
})();

async function setupActivePage() {
	switch (getPage()) {
		case "factions":
			await setupFactionsPage();
			return;
		case "item":
			setupItemPage();
			return;
		case "itemmarket":
			await setupItemMarketPage();
			return;
		case "travel":
			await Promise.all([setupTravelAbroadPage(), setupTravelHomePage()]);
			return;
	}
}
