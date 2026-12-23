import { FEATURE_MANAGER } from "@common/utilities/context";
import HighLowHelperFeature from "@features/high-low-helper/high-low-helper";
import { registerXHRInjector } from "@userscripts/runtime/context/injectors/xhr";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_hlh", settingsManifest);
	registerXHRInjector();

	FEATURE_MANAGER.registerFeature(new HighLowHelperFeature());
})();
