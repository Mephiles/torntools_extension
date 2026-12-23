import { setupUserlistPage } from "@common/pages/userlist-page";
import { FEATURE_MANAGER } from "@common/utilities/context";
import UserlistFilterFeature from "@features/userlist-filter/userlist-filter";
import { registerXHRInjector } from "@userscripts/runtime/context/injectors/xhr";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_ulf", settingsManifest);
	registerXHRInjector();

	setupUserlistPage();

	FEATURE_MANAGER.registerFeature(new UserlistFilterFeature());
})();
