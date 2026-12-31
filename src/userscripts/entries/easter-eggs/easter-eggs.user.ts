import { createOverlay } from "@common/pages/global-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import { logger } from "@common/utilities/logging/logger.ts";
import { api } from "@common/utilities/storage/database.ts";
import EasterEggsFeature from "@features/easter-eggs/easter-eggs.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context.ts";
import { apiSelections } from "@userscripts/runtime/script-api-selections.ts";
import { optionalAPIKey } from "@userscripts/runtime/script-fetch.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_ee", settingsManifest);
	registerNetworkUserscriptContext();

	optionalAPIKey();
	await loadCalendar();

	const feature = new EasterEggsFeature();
	if (!feature.precondition()) return;

	createOverlay();

	FEATURE_MANAGER.registerFeature(feature);
})();

async function loadCalendar() {
	if (!api.torn.key) return;

	try {
		await Promise.all([apiSelections("torn", ["calendar"]), apiSelections("user", ["calendar"])]);
	} catch (error) {
		logger.warn("Couldn't load the event calendar, using the fallback calendar.", error);
	}
}
