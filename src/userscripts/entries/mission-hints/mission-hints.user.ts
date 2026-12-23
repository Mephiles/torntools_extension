import { setupMissionsPage } from "@common/pages/missions-page";
import { FEATURE_MANAGER } from "@common/utilities/context";
import MissionHintsFeature from "@features/mission-hints/mission-hints";
import { registerXHRInjector } from "@userscripts/runtime/context/injectors/xhr";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_mh", settingsManifest);
	registerXHRInjector();

	setupMissionsPage();

	FEATURE_MANAGER.registerFeature(new MissionHintsFeature());
})();
