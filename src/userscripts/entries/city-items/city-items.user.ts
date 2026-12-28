import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import { logger } from "@common/utilities/logging/logger.ts";
import CityItemsFeature from "@features/city-items/city-items.ts";
import { registerCityItemsMapInjector } from "@userscripts/runtime/context/injectors/city-items-map.ts";
import { registerXHRInjector } from "@userscripts/runtime/context/injectors/xhr.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context.ts";
import { ScriptItemResolver } from "@userscripts/runtime/script-item-resolver.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_ci", settingsManifest);
	registerXHRInjector();
	registerCityItemsMapInjector();
	registerNetworkUserscriptContext();
	await ScriptItemResolver.loadItems().catch((cause) => logger.error("Couldn't load items.", cause));

	FEATURE_MANAGER.registerFeature(new CityItemsFeature());
})();
