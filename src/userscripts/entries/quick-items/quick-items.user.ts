import { createOverlay } from "@common/pages/global-page.ts";
import { setupItemPage } from "@common/pages/item-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context";
import QuickItemsFeature from "@features/quick-items/quick-items.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import { registerInjectorUserscriptContext } from "@userscripts/runtime/context/script-injector-context.ts";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context.ts";
import { ScriptItemResolver } from "@userscripts/runtime/script-item-resolver.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_qi", settingsManifest);
	registerNetworkUserscriptContext();
	registerInjectorUserscriptContext();
	await ScriptItemResolver.loadItems();

	createOverlay();
	setupItemPage();

	FEATURE_MANAGER.registerFeature(new QuickItemsFeature());
})();
