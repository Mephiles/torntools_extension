import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import HideTooManyItemsWarningFeature from "@features/hide-too-many-items-warning/hide-too-many-items-warning.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_htmiw", settingsManifest);

	FEATURE_MANAGER.registerFeature(new HideTooManyItemsWarningFeature());
})();
