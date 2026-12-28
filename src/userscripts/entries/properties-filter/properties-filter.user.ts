import { setupPropertiesPage } from "@common/pages/properties-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import PropertiesFilterFeature from "@features/properties-filter/properties-filter.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_pf", settingsManifest);

	setupPropertiesPage();

	FEATURE_MANAGER.registerFeature(new PropertiesFilterFeature());
})();
