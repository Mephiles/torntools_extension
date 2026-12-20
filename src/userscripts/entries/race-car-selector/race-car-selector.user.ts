import { setupRacingPage } from "@common/pages/racing-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context";
import RaceCarSelectorFeature from "@features/race-car-selector/race-car-selector";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context";
import { registerInjectorUserscriptContext } from "@userscripts/runtime/context/script-injector-context";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context";
import { apiSelections } from "@userscripts/runtime/script-api-selections";
import { requiresAPIKey } from "@userscripts/runtime/script-fetch";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_rcs", settingsManifest);
	registerNetworkUserscriptContext();
	registerInjectorUserscriptContext();

	await requiresAPIKey();

	await apiSelections("user", ["enlistedcars"]);

	setupRacingPage();

	FEATURE_MANAGER.registerFeature(new RaceCarSelectorFeature());
})();
