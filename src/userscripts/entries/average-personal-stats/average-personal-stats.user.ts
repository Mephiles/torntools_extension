import { FEATURE_MANAGER } from "@common/utilities/context";
import AveragePersonalStatFeature from "@features/average-personal-stat/average-personal-stat.ts";
import { registerFetchInjector } from "@userscripts/runtime/context/injectors/fetch";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_aps", settingsManifest);
	registerFetchInjector();

	FEATURE_MANAGER.registerFeature(new AveragePersonalStatFeature());
})();
