import { setupBazaarPage } from "@common/pages/bazaar-page.ts";
import { setupItemMarketPage } from "@common/pages/itemmarket-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import { getPage } from "@common/utilities/torn.ts";
import BazaarItemHighlightFeature from "@features/bazaar-item-highlight/bazaar-item-highlight.ts";
import BazaarMarketFeature from "@features/bazaar-market/bazaar-market.svelte.ts";
import { registerFetchInjector } from "@userscripts/runtime/context/injectors/fetch.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context.ts";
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
