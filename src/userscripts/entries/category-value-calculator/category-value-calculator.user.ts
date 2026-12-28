import { setupItemPage } from "@common/pages/item-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import CategoryValueCalculatorFeature from "@features/category-value-calculator/category-value-calculator.ts";
import { registerXHRInjector } from "@userscripts/runtime/context/injectors/xhr.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context.ts";
import { requiresAPIKey } from "@userscripts/runtime/script-fetch.ts";
import { ScriptItemResolver } from "@userscripts/runtime/script-item-resolver.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_cvc", settingsManifest);
	registerNetworkUserscriptContext();
	registerXHRInjector();
	await ScriptItemResolver.loadItems();

	await requiresAPIKey();

	setupItemPage();

	FEATURE_MANAGER.registerFeature(new CategoryValueCalculatorFeature());
})();
