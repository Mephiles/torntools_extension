import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import MuseumAutoFillFeature from "@features/museum-auto-fill/museum-auto-fill.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_maf", settingsManifest);

	const feature = new MuseumAutoFillFeature();
	if (!feature.precondition()) return;

	FEATURE_MANAGER.registerFeature(feature);
})();
