import { setupTravelAbroadPage } from "@common/pages/travel-abroad-page";
import { FEATURE_MANAGER, ttStorage } from "@common/utilities/context";
import { isAbroad } from "@common/utilities/torn";
import AbroadItemsFilterFeature from "@features/abroad-items-filter/abroad-items-filter";
import { registerFetchInjector } from "@userscripts/runtime/context/injectors/fetch";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	if (!isAbroad()) return;

	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_aif", settingsManifest);
	registerFetchInjector();

	await Promise.all([setupTravelAbroadPage(), ttStorage.change({ settings: { pages: { travel: { travelProfits: false } } } })]);

	FEATURE_MANAGER.registerFeature(new AbroadItemsFilterFeature());
})();
