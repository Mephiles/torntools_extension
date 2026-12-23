import { FEATURE_MANAGER } from "@common/utilities/context";
import ForumMenuFeature from "@features/forum-menu/forum-menu";
import { registerXHRInjector } from "@userscripts/runtime/context/injectors/xhr";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_fm2", settingsManifest);
	registerXHRInjector();

	FEATURE_MANAGER.registerFeature(new ForumMenuFeature());
})();
