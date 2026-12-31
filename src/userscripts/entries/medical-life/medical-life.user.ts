import { setupFactionsPage } from "@common/pages/factions-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import { getPage } from "@common/utilities/torn.ts";
import MedicalLifeFeature from "@features/medical-life/medical-life.ts";
import { registerFetchInjector } from "@userscripts/runtime/context/injectors/fetch.ts";
import { registerXHRInjector } from "@userscripts/runtime/context/injectors/xhr.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context.ts";
import { apiSelections } from "@userscripts/runtime/script-api-selections.ts";
import { requiresAPIKey } from "@userscripts/runtime/script-fetch.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	const page = getPage();

	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_ml", settingsManifest);

	registerNetworkUserscriptContext();
	registerXHRInjector();
	if (page === "factions") registerFetchInjector();

	const feature = new MedicalLifeFeature();
	if (!feature.precondition()) return;

	await requiresAPIKey();
	await Promise.all([apiSelections("user", ["perks"]), page === "factions" ? setupFactionsPage() : Promise.resolve()]);

	FEATURE_MANAGER.registerFeature(feature);
})();
