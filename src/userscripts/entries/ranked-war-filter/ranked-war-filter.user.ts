import { setupFactionsPage } from "@common/pages/factions-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import RankedWarFilterFeature from "@features/ranked-war-filter/ranked-war-filter.ts";
import { registerFetchInjector } from "@userscripts/runtime/context/injectors/fetch.ts";
import { registerXHRInjector } from "@userscripts/runtime/context/injectors/xhr.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_rwf", settingsManifest);
	registerFetchInjector();
	registerXHRInjector();

	await setupFactionsPage();

	FEATURE_MANAGER.registerFeature(new RankedWarFilterFeature());
})();
