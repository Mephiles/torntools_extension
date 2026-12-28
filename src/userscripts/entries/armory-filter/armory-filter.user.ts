import { setupFactionsPage } from "@common/pages/factions-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import ArmoryFilterFeature from "@features/armory-filter/armory-filter.ts";
import { registerFetchInjector } from "@userscripts/runtime/context/injectors/fetch.ts";
import { registerXHRInjector } from "@userscripts/runtime/context/injectors/xhr.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context.ts";
import { ScriptItemResolver } from "@userscripts/runtime/script-item-resolver.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_af", settingsManifest);
	registerNetworkUserscriptContext();
	registerFetchInjector();
	registerXHRInjector();
	await ScriptItemResolver.loadItems();

	await setupFactionsPage();

	FEATURE_MANAGER.registerFeature(new ArmoryFilterFeature());
})();
