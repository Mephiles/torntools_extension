import { setupCrimesV2Page } from "@common/pages/crimes2-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context";
import PickpocketingFilterFeature from "@features/pickpocketing-filter/pickpocketing-filter";
import { registerFetchInjector } from "@userscripts/runtime/context/injectors/fetch";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_ppf", settingsManifest);
	registerFetchInjector();

	setupCrimesV2Page();

	FEATURE_MANAGER.registerFeature(new PickpocketingFilterFeature());
})();
