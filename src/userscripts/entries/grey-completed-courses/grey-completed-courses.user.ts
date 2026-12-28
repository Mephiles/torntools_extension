import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import GreyCompletedCoursesFeature from "@features/grey-completed-courses/grey-completed-courses.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_gcc", settingsManifest);

	FEATURE_MANAGER.registerFeature(new GreyCompletedCoursesFeature());
})();
