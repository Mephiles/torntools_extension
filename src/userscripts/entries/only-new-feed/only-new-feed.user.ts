import { FEATURE_MANAGER } from "@common/utilities/context";
import OnlyNewFeedFeature from "@features/only-new-feed/only-new-feed";
import { registerXHRInjector } from "@userscripts/runtime/context/injectors/xhr";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_onf", settingsManifest);
	registerXHRInjector();

	FEATURE_MANAGER.registerFeature(new OnlyNewFeedFeature());
})();
