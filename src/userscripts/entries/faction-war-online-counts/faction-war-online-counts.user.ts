import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import FactionWarOnlineCountsFeature from "@features/faction-war-online-counts/faction-war-online-counts.ts";
import { registerFetchInjector } from "@userscripts/runtime/context/injectors/fetch.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_fwoc", settingsManifest);
	registerFetchInjector();

	FEATURE_MANAGER.registerFeature(new FactionWarOnlineCountsFeature());
})();
