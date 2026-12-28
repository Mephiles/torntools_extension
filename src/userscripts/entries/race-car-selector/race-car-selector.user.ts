import { setupRacingPage } from "@common/pages/racing-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import RaceCarSelectorFeature from "@features/race-car-selector/race-car-selector.ts";
import { registerXHRInjector } from "@userscripts/runtime/context/injectors/xhr.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context.ts";
import { apiSelections } from "@userscripts/runtime/script-api-selections.ts";
import { requiresAPIKey } from "@userscripts/runtime/script-fetch.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_rcs", settingsManifest);
	registerNetworkUserscriptContext();
	registerXHRInjector();

	await requiresAPIKey();

	await apiSelections("user", ["enlistedcars"]);

	setupRacingPage();

	FEATURE_MANAGER.registerFeature(new RaceCarSelectorFeature());
})();
