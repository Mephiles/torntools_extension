import { setupFactionsPage } from "@common/pages/factions-page.ts";
import { setupItemPage } from "@common/pages/item-page.ts";
import { setupItemMarketPage } from "@common/pages/itemmarket-page.ts";
import { setupTravelAbroadPage } from "@common/pages/travel-abroad-page.ts";
import { setupTravelHomePage } from "@common/pages/travel-home-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import { getPage } from "@common/utilities/torn.ts";
import DrugDetailsFeature from "@features/drug-details/drug-details.ts";
import { registerFetchInjector } from "@userscripts/runtime/context/injectors/fetch.ts";
import { registerXHRInjector } from "@userscripts/runtime/context/injectors/xhr.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context.ts";
import { ScriptItemResolver } from "@userscripts/runtime/script-item-resolver.ts";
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
