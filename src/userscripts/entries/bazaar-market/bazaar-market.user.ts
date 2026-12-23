import { setupBazaarPage } from "@common/pages/bazaar-page.ts";
import { setupItemMarketPage } from "@common/pages/itemmarket-page";
import { FEATURE_MANAGER } from "@common/utilities/context";
import { getPage } from "@common/utilities/torn";
import BazaarItemHighlightFeature from "@features/bazaar-item-highlight/bazaar-item-highlight.ts";
import BazaarMarketFeature from "@features/bazaar-market/bazaar-market.svelte.ts";
import { registerFetchInjector } from "@userscripts/runtime/context/injectors/fetch";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context";
import { ScriptItemResolver } from "@userscripts/runtime/script-item-resolver.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_bm", settingsManifest);
	registerNetworkUserscriptContext();
	registerFetchInjector();
	await ScriptItemResolver.loadItems();

	const page = getPage();

	if (page === "bazaar") {
		await setupBazaarPage();

		FEATURE_MANAGER.registerFeature(new BazaarItemHighlightFeature());
	} else if (page === "itemmarket") {
		await setupItemMarketPage();

		FEATURE_MANAGER.registerFeature(new BazaarMarketFeature());
	}
})();
