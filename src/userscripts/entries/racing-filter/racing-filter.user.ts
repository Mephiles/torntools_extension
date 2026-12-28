import { setupRacingPage } from "@common/pages/racing-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import RacingFilterFeature from "@features/racing-filter/racing-filter.ts";
import { registerXHRInjector } from "@userscripts/runtime/context/injectors/xhr.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_rf", settingsManifest);
	registerXHRInjector();

	setupRacingPage();

	FEATURE_MANAGER.registerFeature(new RacingFilterFeature());
})();
