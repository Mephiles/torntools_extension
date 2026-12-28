import { setupMissionsPage } from "@common/pages/missions-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import MissionHintsFeature from "@features/mission-hints/mission-hints.ts";
import { registerXHRInjector } from "@userscripts/runtime/context/injectors/xhr.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_mh", settingsManifest);
	registerXHRInjector();

	setupMissionsPage();

	FEATURE_MANAGER.registerFeature(new MissionHintsFeature());
})();
