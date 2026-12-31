import { setupItemPage } from "@common/pages/item-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import MarketIconsFeature from "@features/market-icons/market-icons.ts";
import { registerXHRInjector } from "@userscripts/runtime/context/injectors/xhr.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context.ts";
import { ScriptItemResolver } from "@userscripts/runtime/script-item-resolver.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_mi2", settingsManifest);
	registerNetworkUserscriptContext();
	registerXHRInjector();
	await ScriptItemResolver.loadItems();

	const feature = new MarketIconsFeature();
	if (!feature.precondition() || (await feature.requirements()) !== true) return;

	setupItemPage();

	FEATURE_MANAGER.registerFeature(feature);
})();
