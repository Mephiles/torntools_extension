import { setupCrimesV2Page } from "@common/pages/crimes2-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import SearchForCashChanceFilterFeature from "@features/search-for-cash-chance-filter/search-for-cash-chance-filter.ts";
import { registerFetchInjector } from "@userscripts/runtime/context/injectors/fetch.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_sfccf", settingsManifest);
	registerFetchInjector();

	setupCrimesV2Page();

	FEATURE_MANAGER.registerFeature(new SearchForCashChanceFilterFeature());
})();
