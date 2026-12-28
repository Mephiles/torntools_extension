import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import AbroadPeopleFilterFeature from "@features/abroad-people-filter/abroad-people-filter.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_fmf", settingsManifest);

	FEATURE_MANAGER.registerFeature(new AbroadPeopleFilterFeature());
})();
