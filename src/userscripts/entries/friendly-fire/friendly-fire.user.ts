import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import { logger } from "@common/utilities/logging/logger.ts";
import { api } from "@common/utilities/storage/database.ts";
import FriendlyFireFeature from "@features/friendly-fire/friendly-fire.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context.ts";
import { apiSelections } from "@userscripts/runtime/script-api-selections.ts";
import { optionalAPIKey } from "@userscripts/runtime/script-fetch.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_ff2", settingsManifest);
	registerNetworkUserscriptContext();

	const feature = new FriendlyFireFeature();
	if (!feature.precondition()) return;

	optionalAPIKey();
	await loadFaction();

	FEATURE_MANAGER.registerFeature(feature);
})();

async function loadFaction() {
	if (!api.torn.key) return;

	try {
		await apiSelections("user", ["faction"]);
	} catch (error) {
		logger.warn("Couldn't load your faction, so the own-faction warning won't be shown.", error);
	}
}
