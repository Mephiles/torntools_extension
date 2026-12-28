import { setupFactionsPage } from "@common/pages/factions-page.ts";
import { setupItemPage } from "@common/pages/item-page.ts";
import { setupTradePage } from "@common/pages/trade-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import { getPage } from "@common/utilities/torn.ts";
import ItemValuesFeature from "@features/item-values/item-values.ts";
import { registerFetchInjector } from "@userscripts/runtime/context/injectors/fetch.ts";
import { registerXHRInjector } from "@userscripts/runtime/context/injectors/xhr.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context.ts";
import { ScriptItemResolver } from "@userscripts/runtime/script-item-resolver.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_iv", settingsManifest);
	registerNetworkUserscriptContext();
	registerFetchInjector();
	registerXHRInjector();
	await ScriptItemResolver.loadItems();

	await setupActivePage();

	FEATURE_MANAGER.registerFeature(new ItemValuesFeature());
})();

async function setupActivePage() {
	switch (getPage()) {
		case "factions":
			await setupFactionsPage();
			return;
		case "item":
			setupItemPage();
			return;
		case "trade":
			setupTradePage();
			return;
	}
}
