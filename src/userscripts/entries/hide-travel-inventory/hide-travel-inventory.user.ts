import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import HideTravelInventoryFeature from "@features/hide-travel-inventory/hide-travel-inventory.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_hti", settingsManifest);

	const feature = new HideTravelInventoryFeature();
	if (!feature.precondition()) return;

	FEATURE_MANAGER.registerFeature(feature);
})();
