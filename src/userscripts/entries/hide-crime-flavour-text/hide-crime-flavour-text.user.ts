import { setupCrimesV2Page } from "@common/pages/crimes2-page";
import { FEATURE_MANAGER } from "@common/utilities/context";
import HideCrimeFlavourTextFeature from "@features/hide-crime-flavour-text/hide-crime-flavour-text.ts";
import { registerFetchInjector } from "@userscripts/runtime/context/injectors/fetch";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_hcft", settingsManifest);
	registerFetchInjector();

	setupCrimesV2Page();

	FEATURE_MANAGER.registerFeature(new HideCrimeFlavourTextFeature());
})();
