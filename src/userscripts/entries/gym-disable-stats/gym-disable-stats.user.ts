import { setupGymPage } from "@common/pages/gym-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import GymDisableStatsFeature from "@features/gym-disable-stats/gym-disable-stats.ts";
import { registerFetchInjector } from "@userscripts/runtime/context/injectors/fetch.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_gds", settingsManifest);
	registerFetchInjector();

	await setupGymPage();

	FEATURE_MANAGER.registerFeature(new GymDisableStatsFeature());
})();
