import { setupGymPage } from "@common/pages/gym-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import { logger } from "@common/utilities/logging/logger.ts";
import GymGainEstimateFeature from "@features/gym-gain-estimate/gym-gain-estimate.ts";
import { registerFetchInjector } from "@userscripts/runtime/context/injectors/fetch.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context.ts";
import { apiSelections } from "@userscripts/runtime/script-api-selections.ts";
import { requiresAPIKey } from "@userscripts/runtime/script-fetch.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_gge", settingsManifest);
	registerNetworkUserscriptContext();
	registerFetchInjector();

	await requiresAPIKey();

	await Promise.all([
		apiSelections("torn", ["gyms"]),
		apiSelections("user", ["perks"]).catch(logger.error), // perks are optional, so doesn't need to be blocking
		setupGymPage(),
	]);

	FEATURE_MANAGER.registerFeature(new GymGainEstimateFeature());
})();
