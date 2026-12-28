import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import CleanFlightFeature from "@features/clean-flight/clean-flight.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_cf", settingsManifest);

	const feature = new CleanFlightFeature();
	if (!feature.precondition()) return;

	FEATURE_MANAGER.registerFeature(feature);
})();
