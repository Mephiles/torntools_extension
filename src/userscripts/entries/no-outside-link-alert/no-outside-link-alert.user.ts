import { FEATURE_MANAGER } from "@common/utilities/context";
import NoOutsideLinkAlertFeature from "@features/no-outside-link-alert/no-outside-link-alert";
import { registerNoOutsideLinkAlertInjector } from "@userscripts/runtime/context/injectors/no-outside-link-alert";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	void registerDatabaseUserscriptContext("tt_nola", settingsManifest);
	registerNoOutsideLinkAlertInjector();

	FEATURE_MANAGER.registerFeature(new NoOutsideLinkAlertFeature());
})();
