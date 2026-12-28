import { setupGymPage } from "@common/pages/gym-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import { logger } from "@common/utilities/logging/logger.ts";
import { api } from "@common/utilities/storage/database.ts";
import SpecialistGymsFeature from "@features/specialist-gyms/specialist-gyms.svelte.ts";
import { registerFetchInjector } from "@userscripts/runtime/context/injectors/fetch.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context.ts";
import { apiSelections } from "@userscripts/runtime/script-api-selections.ts";
import { optionalAPIKey } from "@userscripts/runtime/script-fetch.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_sg", settingsManifest);
	registerNetworkUserscriptContext();
	registerFetchInjector();

	optionalAPIKey();

	await Promise.all([loadGyms(), setupGymPage()]);

	FEATURE_MANAGER.registerFeature(new SpecialistGymsFeature());
})();

/** The train limit needs the gym dots, which the extension normally gets from the API background update. */
async function loadGyms() {
	if (!api.torn.key) return;

	try {
		await apiSelections("torn", ["gyms"]);
	} catch (error) {
		logger.error("Couldn't load the gym data, so training won't be limited by your specialist gyms.", error);
	}
}
