import { FEATURE_MANAGER } from "@common/utilities/context";
import { logger } from "@common/utilities/logging/logger";
import { api } from "@common/utilities/storage/database";
import CompanySpecialsFeature from "@features/company-specials/company-specials";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context";
import { registerInjectorUserscriptContext } from "@userscripts/runtime/context/script-injector-context";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context";
import { apiSelections } from "@userscripts/runtime/script-api-selections";
import { optionalAPIKey } from "@userscripts/runtime/script-fetch.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_cs", settingsManifest);
	registerNetworkUserscriptContext();
	registerInjectorUserscriptContext();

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
