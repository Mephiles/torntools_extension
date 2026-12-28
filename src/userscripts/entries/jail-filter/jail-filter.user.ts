import { setupJailPage } from "@common/pages/jail-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import JailFilterFeature from "@features/jail-filter/jail-filter.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_jf", settingsManifest);

	setupJailPage();

	FEATURE_MANAGER.registerFeature(new JailFilterFeature());
})();
