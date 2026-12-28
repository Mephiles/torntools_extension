import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import MuseumMarketLinkFeature from "@features/museum-market-link/museum-market-link.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context.ts";
import { ScriptItemResolver } from "@userscripts/runtime/script-item-resolver.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_mml", settingsManifest);
	registerNetworkUserscriptContext();
	await ScriptItemResolver.loadItems();

	const feature = new MuseumMarketLinkFeature();
	if (!feature.precondition()) return;

	FEATURE_MANAGER.registerFeature(feature);
})();
