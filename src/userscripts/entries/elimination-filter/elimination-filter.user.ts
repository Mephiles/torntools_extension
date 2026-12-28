import { setupEliminationPage } from "@common/pages/elimination-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import EliminationFilterFeature from "@features/elimination-filter/elimination-filter.ts";
import { registerFetchInjector } from "@userscripts/runtime/context/injectors/fetch.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_ef2", settingsManifest);
	registerFetchInjector();

	setupEliminationPage();

	FEATURE_MANAGER.registerFeature(new EliminationFilterFeature());
})();
