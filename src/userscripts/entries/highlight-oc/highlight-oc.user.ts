import { setupFactionsPage } from "@common/pages/factions-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import HighlightOCFeature from "@features/highlight-oc/highlight-oc.ts";
import { registerFetchInjector } from "@userscripts/runtime/context/injectors/fetch.ts";
import { registerXHRInjector } from "@userscripts/runtime/context/injectors/xhr.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context.ts";
import { apiSelections } from "@userscripts/runtime/script-api-selections.ts";
import { requiresAPIKey } from "@userscripts/runtime/script-fetch.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_hoc", settingsManifest);
	registerNetworkUserscriptContext();
	registerFetchInjector();
	registerXHRInjector();

	const feature = new HighlightOCFeature();
	if (!feature.precondition()) return;

	await requiresAPIKey();
	await apiSelections("user", ["profile", "organizedcrime"]);

	await setupFactionsPage();

	FEATURE_MANAGER.registerFeature(feature);
})();
