import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import NoOutsideLinkAlertFeature from "@features/no-outside-link-alert/no-outside-link-alert.ts";
import { registerNoOutsideLinkAlertInjector } from "@userscripts/runtime/context/injectors/no-outside-link-alert.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	void registerDatabaseUserscriptContext("tt_nola", settingsManifest);
	registerNoOutsideLinkAlertInjector();

	FEATURE_MANAGER.registerFeature(new NoOutsideLinkAlertFeature());
})();
