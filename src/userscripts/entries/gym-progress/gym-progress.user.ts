import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import { logger } from "@common/utilities/logging/logger.ts";
import { api } from "@common/utilities/storage/database.ts";
import GymProgressFeature from "@features/gym-progress/gym-progress.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context.ts";
import { apiSelections } from "@userscripts/runtime/script-api-selections.ts";
import { optionalAPIKey } from "@userscripts/runtime/script-fetch.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_gp", settingsManifest);
	registerNetworkUserscriptContext();

	optionalAPIKey();
	await loadPerks();

	FEATURE_MANAGER.registerFeature(new GymProgressFeature());
})();

async function loadPerks() {
	if (!api.torn.key) return;

	try {
		await apiSelections("user", ["perks"]);
	} catch (error) {
		logger.error("Couldn't load the user's perks, so gym progress won't account for the gym experience perk.", error);
	}
}
