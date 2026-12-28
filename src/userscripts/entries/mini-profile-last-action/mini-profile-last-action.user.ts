import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import MiniProfileLastActionFeature from "@features/mini-profile-last-action/mini-profile-last-action.ts";
import { registerFetchInjector } from "@userscripts/runtime/context/injectors/fetch.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_mpla", settingsManifest);
	registerFetchInjector();

	FEATURE_MANAGER.registerFeature(new MiniProfileLastActionFeature());
})();
