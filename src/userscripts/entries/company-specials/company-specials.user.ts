import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import { logger } from "@common/utilities/logging/logger.ts";
import { api } from "@common/utilities/storage/database.ts";
import CompanySpecialsFeature from "@features/company-specials/company-specials.ts";
import { registerXHRInjector } from "@userscripts/runtime/context/injectors/xhr.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context.ts";
import { apiSelections } from "@userscripts/runtime/script-api-selections.ts";
import { optionalAPIKey } from "@userscripts/runtime/script-fetch.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_cs", settingsManifest);
	registerNetworkUserscriptContext();
	registerXHRInjector();

	optionalAPIKey();

	await loadMerits();

	FEATURE_MANAGER.registerFeature(new CompanySpecialsFeature());
})();

async function loadMerits() {
	if (!api.torn.key) return;

	try {
		await apiSelections("user", ["merits"]);
	} catch (error) {
		logger.error("Couldn't load your merits, so the mug range will not be adjusted.", error);
	}
}
