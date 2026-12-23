import { FEATURE_MANAGER } from "@common/utilities/context";
import { logger } from "@common/utilities/logging/logger";
import CityItemsFeature from "@features/city-items/city-items";
import { registerCityItemsMapInjector } from "@userscripts/runtime/context/injectors/city-items-map";
import { registerXHRInjector } from "@userscripts/runtime/context/injectors/xhr";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context";
import { ScriptItemResolver } from "@userscripts/runtime/script-item-resolver";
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
