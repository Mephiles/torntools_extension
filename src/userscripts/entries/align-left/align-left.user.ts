import { handleDeviceSizeClasses } from "@common/pages/global-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context";
import AlignLeftFeature from "@features/align-left/align-left";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	// Skip waiting on this one as it's not critical in this case and helps with visual flashing.
	void registerDatabaseUserscriptContext("tt_al", settingsManifest);

	handleDeviceSizeClasses(); // doing this manual since it's time-critical

	FEATURE_MANAGER.registerFeature(new AlignLeftFeature());
})();
