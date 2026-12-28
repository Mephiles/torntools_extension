import { setupFactionsPage } from "@common/pages/factions-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import FoldFactionInfoboxFeature from "@features/fold-faction-infobox/fold-faction-infobox.ts";
import { registerFetchInjector } from "@userscripts/runtime/context/injectors/fetch.ts";
import { registerXHRInjector } from "@userscripts/runtime/context/injectors/xhr.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_fi2", settingsManifest);
	registerFetchInjector();
	registerXHRInjector();

	const feature = new FoldFactionInfoboxFeature();
	if (!feature.precondition()) return;

	await setupFactionsPage();

	FEATURE_MANAGER.registerFeature(feature);
})();
