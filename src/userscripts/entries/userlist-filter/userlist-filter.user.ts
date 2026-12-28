import { setupUserlistPage } from "@common/pages/userlist-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import UserlistFilterFeature from "@features/userlist-filter/userlist-filter.ts";
import { registerXHRInjector } from "@userscripts/runtime/context/injectors/xhr.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_ulf", settingsManifest);
	registerXHRInjector();

	setupUserlistPage();

	FEATURE_MANAGER.registerFeature(new UserlistFilterFeature());
})();
