import { setupCrimesV2Page } from "@common/pages/crimes2-page";
import { FEATURE_MANAGER } from "@common/utilities/context";
import SearchForCashChanceFilterFeature from "@features/search-for-cash-chance-filter/search-for-cash-chance-filter";
import { registerFetchInjector } from "@userscripts/runtime/context/injectors/fetch";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_sfccf", settingsManifest);
	registerFetchInjector();

	setupCrimesV2Page();

	FEATURE_MANAGER.registerFeature(new SearchForCashChanceFilterFeature());
})();
