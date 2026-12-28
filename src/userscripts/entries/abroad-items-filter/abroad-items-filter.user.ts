import { setupTravelAbroadPage } from "@common/pages/travel-abroad-page.ts";
import { FEATURE_MANAGER, ttStorage } from "@common/utilities/context.ts";
import { isAbroad } from "@common/utilities/torn.ts";
import AbroadItemsFilterFeature from "@features/abroad-items-filter/abroad-items-filter.ts";
import { registerFetchInjector } from "@userscripts/runtime/context/injectors/fetch.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	if (!isAbroad()) return;

	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_aif", settingsManifest);
	registerFetchInjector();

	await Promise.all([setupTravelAbroadPage(), ttStorage.change({ settings: { pages: { travel: { travelProfits: false } } } })]);

	FEATURE_MANAGER.registerFeature(new AbroadItemsFilterFeature());
})();
